from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
import uuid

from database import get_db
from models import User, UserRole
from schemas import UserResponse, UserUpdate
from routers.auth import get_current_user, require_admin

router = APIRouter()

@router.get("/", response_model=List[UserResponse])
def get_all_users(db: Session = Depends(get_db), current_user: User = Depends(require_admin)):
    """
    List all catalogued users. Administrative privileges required.
    """
    return db.query(User).all()


@router.get("/{user_id}", response_model=UserResponse)
def get_user_profile(user_id: uuid.UUID, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """
    Fetch a single user profile. Must be an authenticated user.
    """
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"User with identifier '{user_id}' does not exist."
        )
    return user


@router.put("/{user_id}", response_model=UserResponse)
def update_user_profile(
    user_id: uuid.UUID,
    payload: UserUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Modify an active user account. Users can only update their own profile unless they are an admin.
    """
    # Enforce authorization rules
    if current_user.id != user_id and current_user.role != UserRole.admin:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Unauthorized: You cannot modify records belonging to other users."
        )

    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Target user record was not found."
        )

    # Perform incremental payload updates
    if payload.name is not None:
        user.name = payload.name
    if payload.email is not None:
        # Check uniqueness if email is changed
        if payload.email != user.email:
            duplicate = db.query(User).filter(User.email == payload.email).first()
            if duplicate:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="This email updated target is already claimed by another user."
                )
            user.email = payload.email

    # Role updates restricted strictly to Admins
    if payload.role is not None:
         if current_user.role != UserRole.admin:
              raise HTTPException(
                  status_code=status.HTTP_403_FORBIDDEN,
                  detail="Unauthorized: Only Administrators can promote or demote roles."
              )
         user.role = payload.role

    db.commit()
    db.refresh(user)
    return user


@router.delete("/{user_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_user_account(user_id: uuid.UUID, db: Session = Depends(get_db), current_user: User = Depends(require_admin)):
    """
    Deregister and purge a user profile. Administrative privileges required.
    """
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="The specified user does not exist."
        )
    
    # Prevent self deletion of admin by accident
    if current_user.id == user_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Deletion Denied: Administrative security block prevents self-deletion."
        )

    db.delete(user)
    db.commit()
    return None
