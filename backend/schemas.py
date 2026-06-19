from pydantic import BaseModel, ConfigDict, Field
from datetime import datetime
import uuid
from typing import List, Optional
from models import UserRole, MembershipStatus, B2BOrderStatus

# === USER / AUTH SCHEMAS ===

class UserBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=100, description="Full name or business title")
    email: str = Field(..., pattern=r"^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,4}$", description="Valid contact email address")

class UserCreate(UserBase):
    password: str = Field(..., min_length=6, description="Raw password, plain text (hashed in controller)")

class UserUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=1, max_length=100)
    email: Optional[str] = Field(None, pattern=r"^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,4}$")
    role: Optional[UserRole] = None

class UserResponse(UserBase):
    id: uuid.UUID
    role: UserRole
    membership_status: MembershipStatus
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    user_id: Optional[str] = None


# === PORTFOLIO POST SCHEMAS ===

class PostBase(BaseModel):
    image_url: str = Field(..., pattern=r"^https?://.+", description="Url linking to asset")
    caption: Optional[str] = None
    tags: List[str] = []

class PostCreate(PostBase):
    pass

class PostResponse(PostBase):
    id: uuid.UUID
    user_id: uuid.UUID
    likes_count: int
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


# === SHOP PRODUCT SCHEMAS ===

class ProductBase(BaseModel):
    title: str = Field(..., max_length=150)
    description: Optional[str] = None
    price: float = Field(..., ge=0.00, description="Minimum retail price model")
    image_url: str = Field(..., pattern=r"^https?://.+")
    category: str = Field(..., max_length=50)
    stock: int = Field(..., ge=0)

class ProductCreate(ProductBase):
    pass

class ProductResponse(ProductBase):
    id: uuid.UUID
    designer_id: uuid.UUID
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


# === CLIENT TRANSACTION ORDERS SCHEMAS (B2C) ===

class OrderCreate(BaseModel):
    product_id: uuid.UUID
    quantity: int = Field(1, ge=1)

class OrderResponse(BaseModel):
    id: uuid.UUID
    buyer_id: uuid.UUID
    product_id: uuid.UUID
    quantity: int
    total_price: float
    status: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


# === B2B CORPORATE ORDERS SCHEMAS ===

class B2BOrderCreate(BaseModel):
    suit_color: str = Field(..., max_length=50, description="Ex: Royal Indigo Velvet")
    print_design: str = Field(..., max_length=100, description="Ex: Sartorial Hairline Pinstripe")
    embroidery_design: str = Field(..., max_length=100, description="Ex: Silver Crest Monogram Cuffs")
    quantity: int = Field(..., ge=10, le=150, description="B2B volume constraints (10 min, 150 max)")

class B2BOrderUpdateStatus(BaseModel):
    status: B2BOrderStatus

class B2BOrderResponse(BaseModel):
    id: uuid.UUID
    client_id: uuid.UUID
    suit_color: str
    print_design: str
    embroidery_design: str
    quantity: int
    status: B2BOrderStatus
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


# === MEMBERSHIP SCHEMAS ===

class MembershipCreate(BaseModel):
    plan: str = Field("designer_pro_monthly", description="Identifier string of subscription tier")

class MembershipResponse(BaseModel):
    id: uuid.UUID
    user_id: uuid.UUID
    plan: str
    start_date: datetime
    end_date: datetime
    payment_status: str

    model_config = ConfigDict(from_attributes=True)

class MembershipStatusResponse(BaseModel):
    is_active: bool
    membership_status: MembershipStatus
    plan: Optional[str] = None
    expiry_date: Optional[datetime] = None


# === INTERACTION LIKES & COMMENTS SCHEMAS ===

class LikeResponse(BaseModel):
    id: uuid.UUID
    user_id: uuid.UUID
    post_id: uuid.UUID
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)

class CommentCreate(BaseModel):
    content: str = Field(..., min_length=1, description="Comment body content")

class CommentResponse(BaseModel):
    id: uuid.UUID
    user_id: uuid.UUID
    post_id: uuid.UUID
    content: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


# === NESTED DETAIL SCHEMAS ===

class PostDetailResponse(PostResponse):
    comments: List[CommentResponse] = []
    likes: List[LikeResponse] = []

    model_config = ConfigDict(from_attributes=True)
