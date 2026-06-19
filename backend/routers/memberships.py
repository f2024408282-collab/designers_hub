from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from datetime import datetime, timedelta
from typing import List
import uuid

from database import get_db
from models import User, Membership, MembershipStatus, UserRole
from schemas import MembershipResponse, MembershipStatusResponse, MembershipCreate
from routers.auth import get_current_user, require_admin

router = APIRouter()

@router.post("/activate", response_model=MembershipResponse, status_code=status.HTTP_201_CREATED)
def activate_premium_membership(
    payload: MembershipCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Simulate payment checkpoint, upgrading client status to Paid structures with rolling 30-day cycles.
    """
    # 1. Elevate user row status in Database
    current_user.membership_status = MembershipStatus.paid

    # 2. Add structural billing record
    now = datetime.utcnow()
    cycle_end = now + timedelta(days=30)
    
    new_mem = Membership(
        user_id=current_user.id,
        plan=payload.plan,
        start_date=now,
        end_date=cycle_end,
        payment_status="paid"
    )
    
    db.add(new_mem)
    db.commit()
    db.refresh(new_mem)
    return new_mem


@router.get("/status", response_model=MembershipStatusResponse)
def get_personal_subscription_status(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Look up user membership privileges, identifying expiry deadlines.
    """
    # Check latest membership entry
    latest_mem = db.query(Membership)\
        .filter(Membership.user_id == current_user.id)\
        .order_by(Membership.end_date.desc())\
        .first()

    is_active = False
    expiry_date = None
    plan_name = None

    if latest_mem:
        expiry_date = latest_mem.end_date
        plan_name = latest_mem.plan
        # Ensure it has not expired yet of time
        if expiry_date > datetime.utcnow() and latest_mem.payment_status == "paid":
             is_active = True

    # Overwrite is_active with True if the user role is Admin (Admins bypass validation naturally)
    if current_user.role == UserRole.admin:
         is_active = True

    return {
        "is_active": is_active,
        "membership_status": current_user.membership_status,
        "plan": plan_name,
        "expiry_date": expiry_date
    }


@router.get("/", response_model=List[MembershipResponse])
def get_all_memberships(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin)
):
    """
    Display comprehensive system membership histories. Admin credentials required.
    """
    return db.query(Membership).order_by(Membership.start_date.desc()).all()


@router.put("/{user_id}/revoke")
def revoke_user_membership(
    user_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin)
):
    """
    Revoke a premium membership, downgrading users to Free-Tier. Admin credentials required.
    """
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="The specified user does not exist."
        )

    # Downgrade user membership flag back to free
    user.membership_status = MembershipStatus.free

    # Update payment statuses of any remaining open memberships for safety
    active_mems = db.query(Membership).filter(Membership.user_id == user_id, Membership.payment_status == "paid").all()
    for mem in active_mems:
        mem.payment_status = "revoked"

    db.commit()
    return {
        "status": "revoked",
        "user_id": user_id,
        "new_membership_status": user.membership_status,
        "detail": "Premium subscription has been successfully canceled and active passes invalidated."
    }
