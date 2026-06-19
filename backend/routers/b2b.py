from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import List
import uuid

from database import get_db
from models import B2BOrder, User, UserRole, B2BOrderStatus
from schemas import B2BOrderCreate, B2BOrderResponse, B2BOrderUpdateStatus
from routers.auth import get_current_user, require_admin

router = APIRouter()

@router.post("/orders/", response_model=B2BOrderResponse, status_code=status.HTTP_201_CREATED)
def submit_b2b_apparel_order(
    payload: B2BOrderCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Submit a custom bespoke 2-piece manufacturing batch order. Min order size is 10 units.
    """
    new_b2b_order = B2BOrder(
        client_id=current_user.id,
        suit_color=payload.suit_color,
        print_design=payload.print_design,
        embroidery_design=payload.embroidery_design,
        quantity=payload.quantity,
        status=B2BOrderStatus.pending
    )
    db.add(new_b2b_order)
    db.commit()
    db.refresh(new_b2b_order)
    return new_b2b_order


@router.get("/orders/", response_model=List[B2BOrderResponse])
def list_b2b_apparel_orders(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    List B2B orders. Admins see all requests globally, clients see only their own batches.
    """
    if current_user.role == UserRole.admin:
        return db.query(B2BOrder).order_by(B2BOrder.created_at.desc()).all()
    else:
        return db.query(B2BOrder).filter(B2BOrder.client_id == current_user.id).order_by(B2BOrder.created_at.desc()).all()


@router.get("/orders/{order_id}", response_model=B2BOrderResponse)
def view_b2b_order_details(
    order_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    View specifications of a specific custom suit batch order. Ownership checks apply.
    """
    order = db.query(B2BOrder).filter(B2BOrder.id == order_id).first()
    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"B2B Custom apparel order '{order_id}' was not found."
        )

    # Restriction: Admin or owning client only
    if order.client_id != current_user.id and current_user.role != UserRole.admin:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access Denied: You are not authorized to view this manufacturing order payload."
        )
    return order


@router.put("/orders/{order_id}/confirm", response_model=B2BOrderResponse)
def confirm_b2b_factory_order(
    order_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin)
):
    """
    Transition order status to 'confirmed'. Restricted to Administrative operations managers.
    """
    order = db.query(B2BOrder).filter(B2BOrder.id == order_id).first()
    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Selected B2B Order doesn't exist."
        )

    order.status = B2BOrderStatus.confirmed
    db.commit()
    db.refresh(order)
    return order


@router.put("/orders/{order_id}/status", response_model=B2BOrderResponse)
def update_b2b_production_status(
    order_id: uuid.UUID,
    payload: B2BOrderUpdateStatus,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin)
):
    """
    Modify manufacturing pipeline phases (pending -> confirmed -> in_production -> delivered). Admins only.
    """
    order = db.query(B2BOrder).filter(B2BOrder.id == order_id).first()
    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="B2B order record not found."
        )

    order.status = payload.status
    db.commit()
    db.refresh(order)
    return order


@router.get("/dashboard/")
def get_b2b_dashboard_metrics(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin)
):
    """
    Produce statistics summaries tracking active production lines. Administrative credentials required.
    """
    total_orders = db.query(B2BOrder).count()
    pending_count = db.query(B2BOrder).filter(B2BOrder.status == B2BOrderStatus.pending).count()
    confirmed_count = db.query(B2BOrder).filter(B2BOrder.status == B2BOrderStatus.confirmed).count()
    in_production_count = db.query(B2BOrder).filter(B2BOrder.status == B2BOrderStatus.in_production).count()
    delivered_count = db.query(B2BOrder).filter(B2BOrder.status == B2BOrderStatus.delivered).count()

    total_units_sum = db.query(func.sum(B2BOrder.quantity)).scalar() or 0

    return {
        "metrics": {
            "total_orders": total_orders,
            "pending_count": pending_count,
            "confirmed_count": confirmed_count,
            "in_production_count": in_production_count,
            "delivered_count": delivered_count,
            "active_production_units": total_units_sum
        }
    }
