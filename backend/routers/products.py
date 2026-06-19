from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Optional
from decimal import Decimal
import uuid

from database import get_db
from models import Product, Order, User, UserRole
from schemas import ProductCreate, ProductResponse, OrderCreate, OrderResponse
from routers.auth import get_current_user, require_paid_member

router = APIRouter()

@router.post("/", response_model=ProductResponse, status_code=status.HTTP_201_CREATED)
def list_product_for_sale(
    payload: ProductCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_paid_member)
):
    """
    Publish a standard clothing apparel garment in the Designer Boutique. Paid membership required.
    """
    new_product = Product(
        designer_id=current_user.id,
        title=payload.title,
        description=payload.description,
        price=Decimal(payload.price),
        image_url=payload.image_url,
        category=payload.category,
        stock=payload.stock
    )
    db.add(new_product)
    db.commit()
    db.refresh(new_product)
    return new_product


@router.get("/", response_model=List[ProductResponse])
def browse_active_products(category: Optional[str] = None, db: Session = Depends(get_db)):
    """
    Browse garments currently displayed in the catalog, with optional category filter.
    """
    query = db.query(Product)
    if category:
        query = query.filter(Product.category.ilike(category))
    return query.order_by(Product.created_at.desc()).all()


@router.get("/{product_id}", response_model=ProductResponse)
def get_product_details(product_id: uuid.UUID, db: Session = Depends(get_db)):
    """
    Get specifications and active stock margins for a single boutique garment.
    """
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Boutique item with identifier '{product_id}' doesn't exist."
        )
    return product


@router.put("/{product_id}", response_model=ProductResponse)
def update_garment_listing(
    product_id: uuid.UUID,
    payload: ProductCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Update boutique listing properties (restricted strictly to owner designer).
    """
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product record was not found."
        )

    # Restriction: Owner only
    if product.designer_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Unauthorized access: Only the merchant designer who originally posted this listing can make edits."
        )

    product.title = payload.title
    product.description = payload.description
    product.price = Decimal(payload.price)
    product.image_url = payload.image_url
    product.category = payload.category
    product.stock = payload.stock

    db.commit()
    db.refresh(product)
    return product


@router.delete("/{product_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_garment_listing(
    product_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Purge a boutique listing. Allowed for owning designer or standard administrators.
    """
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Selected item is missing."
        )

    # Owner or Admin constraint
    if product.designer_id != current_user.id and current_user.role != UserRole.admin:
         raise HTTPException(
             status_code=status.HTTP_403_FORBIDDEN,
             detail="Unauthorized access: You must either own this boutique item or possess administrative rights to delete it."
         )

    db.delete(product)
    db.commit()
    return None


@router.post("/{product_id}/buy", response_model=OrderResponse, status_code=status.HTTP_201_CREATED)
def purchase_direct_garment_unit(
    product_id: uuid.UUID,
    payload: OrderCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Create a checkout transaction order, confirming capital exchanges and decrementing stock.
    """
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
         raise HTTPException(
             status_code=status.HTTP_404_NOT_FOUND,
             detail="Selected garment lookup failed."
         )

    if product.stock < payload.quantity:
         raise HTTPException(
             status_code=status.HTTP_400_BAD_REQUEST,
             detail=f"Out of stock: Only {product.stock} units are currently available for purchase."
         )

    # Decrement inventory stock
    product.stock -= payload.quantity
    
    # Calculate order price total
    total = product.price * payload.quantity

    new_order = Order(
        buyer_id=current_user.id,
        product_id=product.id,
        quantity=payload.quantity,
        total_price=total,
        status="paid" # automatically marked paid upon direct buy simulation
    )

    db.add(new_order)
    db.commit()
    db.refresh(new_order)
    return new_order
