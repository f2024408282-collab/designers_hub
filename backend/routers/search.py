from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from database import get_db
from models import Post, Product
from schemas import PostResponse, ProductResponse

router = APIRouter()

@router.get("/posts", response_model=List[PostResponse])
def search_posts(q: str = Query("", description="Search term for caption or tags"), db: Session = Depends(get_db)):
    """
    Search posts by caption or tags (case-insensitive substring matched).
    """
    posts = db.query(Post).order_by(Post.created_at.desc()).all()
    if not q:
        return posts
    
    q_lower = q.lower().strip()
    results = []
    for p in posts:
        caption_text = (p.caption or "").lower()
        tags_list = [tag.lower() for tag in (p.tags or [])]
        caption_match = q_lower in caption_text
        tag_match = any(q_lower in tag for tag in tags_list)
        if caption_match or tag_match:
            results.append(p)
    return results

@router.get("/products", response_model=List[ProductResponse])
def search_products(
    q: str = Query("", description="Search term for title or description"),
    category: str = Query("", description="Filter products by category name"),
    db: Session = Depends(get_db)
):
    """
    Search and filter products by category and query term.
    """
    query = db.query(Product)
    if category.strip():
        query = query.filter(Product.category.ilike(category.strip()))
        
    products = query.order_by(Product.created_at.desc()).all()
    if not q:
        return products
        
    q_lower = q.lower().strip()
    results = []
    for p in products:
        title_text = (p.title or "").lower()
        desc_text = (p.description or "").lower()
        if q_lower in title_text or q_lower in desc_text:
            results.append(p)
    return results
