import uuid
from datetime import datetime
from sqlalchemy.orm import Session
from models import User, Membership, MembershipStatus

def check_membership_expired(user_id: uuid.UUID, db: Session) -> bool:
    """
    Checks if a user's membership has expired (or if they have no active subscription)
    and resets their status back to 'free' in the database.
    
    Returns:
        True if the membership was found to be expired and was updated to 'free',
        False otherwise.
    """
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        return False
        
    if user.membership_status == MembershipStatus.free:
        return False

    # Retrieve the latest membership record sorted by end_date descending
    latest_mem = db.query(Membership)\
        .filter(Membership.user_id == user_id)\
        .order_by(Membership.end_date.desc())\
        .first()

    if not latest_mem:
        # Active status without a record. Revert to free.
        user.membership_status = MembershipStatus.free
        db.commit()
        db.refresh(user)
        return True

    # If the end date has passed, or payment status is not paid, revert back to free status
    if latest_mem.end_date < datetime.utcnow() or latest_mem.payment_status != "paid":
        user.membership_status = MembershipStatus.free
        db.commit()
        db.refresh(user)
        return True

    return False
