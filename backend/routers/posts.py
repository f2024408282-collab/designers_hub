from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
import uuid

from database import get_db
from models import Post, Like, Comment, User, UserRole
from schemas import PostCreate, PostResponse, PostDetailResponse, CommentCreate, CommentResponse
from routers.auth import get_current_user, require_paid_member

router = APIRouter()

@router.post("/", response_model=PostResponse, status_code=status.HTTP_201_CREATED)
def create_portfolio_lookbook(
    payload: PostCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_paid_member)
):
    """
    Publish a portfolio lookbook image. Restriced strictly to Paid Designers to keep feed premier.
    """
    new_post = Post(
        user_id=current_user.id,
        image_url=payload.image_url,
        caption=payload.caption,
        tags=payload.tags,
        likes_count=0
    )
    db.add(new_post)
    db.commit()
    db.refresh(new_post)
    return new_post


@router.get("/", response_model=List[PostResponse])
def get_public_feed(db: Session = Depends(get_db)):
    """
    Publicly browsable social lookbook feed of garments, ordering by latest creations.
    """
    return db.query(Post).order_by(Post.created_at.desc()).all()


@router.get("/{post_id}", response_model=PostDetailResponse)
def get_post_detail(post_id: uuid.UUID, db: Session = Depends(get_db)):
    """
    Fetch comprehensive post details complete with comments lists and active likes counts.
    """
    post = db.query(Post).filter(Post.id == post_id).first()
    if not post:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Lookbook with identifier '{post_id}' was not found."
        )
    return post


@router.delete("/{post_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_portfolio_post(
    post_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Remove lookbook. Users can destroy their own creations, and Admins can purge anything.
    """
    post = db.query(Post).filter(Post.id == post_id).first()
    if not post:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Specify lookbook page is missing."
        )

    # Check ownership or admin status
    if post.user_id != current_user.id and current_user.role != UserRole.admin:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Deletion Denied: You cannot delete collections posted by other designers."
        )

    db.delete(post)
    db.commit()
    return None


@router.post("/{post_id}/like")
def toggle_post_like(
    post_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Toggle social interaction like flags on lookbooks. Double click reverts likes.
    """
    post = db.query(Post).filter(Post.id == post_id).first()
    if not post:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="The targeted post does not exist."
        )

    # Query for pre-existing like
    existing_like = db.query(Like).filter(Like.user_id == current_user.id, Like.post_id == post_id).first()
    
    if existing_like:
        # Double like means unlike/toggle off
        db.delete(existing_like)
        # Safely decrement cached likes count
        if post.likes_count > 0:
            post.likes_count -= 1
        db.commit()
        db.refresh(post)
        return {"starred": False, "likes_count": post.likes_count, "detail": "Unlike operation completed."}
    else:
        # Insert a fresh like row
        new_like = Like(user_id=current_user.id, post_id=post_id)
        db.add(new_like)
        # Increment cached marker
        post.likes_count += 1
        db.commit()
        db.refresh(post)
        return {"starred": True, "likes_count": post.likes_count, "detail": "Starred lookbook post successfully."}


@router.post("/{post_id}/comment", response_model=CommentResponse, status_code=status.HTTP_201_CREATED)
def write_design_review_comment(
    post_id: uuid.UUID,
    payload: CommentCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Post a designer review comment on lookbook garment projects. Authed users only.
    """
    post = db.query(Post).filter(Post.id == post_id).first()
    if not post:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Lookbook targeted for comment upload is missing."
        )

    new_comment = Comment(
        user_id=current_user.id,
        post_id=post_id,
        content=payload.content.strip()
    )
    db.add(new_comment)
    db.commit()
    db.refresh(new_comment)
    return new_comment
