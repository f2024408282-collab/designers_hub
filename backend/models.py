import enum
import uuid
from sqlalchemy import Column, Integer, String, Text, Numeric, ForeignKey, DateTime, Enum, UniqueConstraint
from sqlalchemy.dialects.postgresql import UUID, ARRAY
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from database import Base

# === DATABASE ENUMS ===

class UserRole(str, enum.Enum):
    admin = "admin"
    designer = "designer"
    client = "client"

class MembershipStatus(str, enum.Enum):
    free = "free"
    paid = "paid"

class B2BOrderStatus(str, enum.Enum):
    pending = "pending"
    confirmed = "confirmed"
    in_production = "in_production"
    delivered = "delivered"

# === DATABASE MODELS ===

class User(Base):
    __tablename__ = "users"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = Column(String(100), nullable=False)
    email = Column(String(255), unique=True, index=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    role = Column(Enum(UserRole), nullable=False, default=UserRole.designer)
    membership_status = Column(Enum(MembershipStatus), nullable=False, default=MembershipStatus.free)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # ORM Relationships
    posts = relationship("Post", back_populates="user", cascade="all, delete-orphan")
    products = relationship("Product", back_populates="designer", cascade="all, delete-orphan")
    orders = relationship("Order", back_populates="buyer")
    b2b_orders = relationship("B2BOrder", back_populates="client")
    memberships = relationship("Membership", back_populates="user", cascade="all, delete-orphan")
    likes = relationship("Like", back_populates="user", cascade="all, delete-orphan")
    comments = relationship("Comment", back_populates="user", cascade="all, delete-orphan")


class Post(Base):
    __tablename__ = "posts"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    image_url = Column(Text, nullable=False)
    caption = Column(Text, nullable=True)
    tags = Column(ARRAY(String(50)), server_default="{}", default=list)
    likes_count = Column(Integer, nullable=False, default=0)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # ORM Relationships
    user = relationship("User", back_populates="posts")
    likes = relationship("Like", back_populates="post", cascade="all, delete-orphan")
    comments = relationship("Comment", back_populates="post", cascade="all, delete-orphan")


class Product(Base):
    __tablename__ = "products"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    designer_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    title = Column(String(150), nullable=False)
    description = Column(Text, nullable=True)
    price = Column(Numeric(10, 2), nullable=False)
    image_url = Column(Text, nullable=False)
    category = Column(String(50), nullable=False)
    stock = Column(Integer, nullable=False, default=0)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # ORM Relationships
    designer = relationship("User", back_populates="products")
    orders = relationship("Order", back_populates="product")


class Order(Base):
    __tablename__ = "orders"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    buyer_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="RESTRICT"), nullable=False)
    product_id = Column(UUID(as_uuid=True), ForeignKey("products.id", ondelete="RESTRICT"), nullable=False)
    quantity = Column(Integer, nullable=False, default=1)
    total_price = Column(Numeric(10, 2), nullable=False)
    status = Column(String(50), nullable=False, default="pending")
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # ORM Relationships
    buyer = relationship("User", back_populates="orders")
    product = relationship("Product", back_populates="orders")


class B2BOrder(Base):
    __tablename__ = "b2b_orders"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    client_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="RESTRICT"), nullable=False)
    suit_color = Column(String(50), nullable=False)
    print_design = Column(String(100), nullable=False)
    embroidery_design = Column(String(100), nullable=False)
    quantity = Column(Integer, nullable=False)
    status = Column(Enum(B2BOrderStatus), nullable=False, default=B2BOrderStatus.pending)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # ORM Relationships
    client = relationship("User", back_populates="b2b_orders")


class Membership(Base):
    __tablename__ = "memberships"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    plan = Column(String(50), nullable=False) # e.g. "free_tier", "designer_pro_monthly", "designer_pro_annual"
    start_date = Column(DateTime(timezone=True), nullable=False)
    end_date = Column(DateTime(timezone=True), nullable=False)
    payment_status = Column(String(50), nullable=False) # e.g. "paid", "unpaid", "active"

    # ORM Relationships
    user = relationship("User", back_populates="memberships")


class Like(Base):
    __tablename__ = "likes"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    post_id = Column(UUID(as_uuid=True), ForeignKey("posts.id", ondelete="CASCADE"), nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # ORM Relationships
    user = relationship("User", back_populates="likes")
    post = relationship("Post", back_populates="likes")

    __table_args__ = (
        UniqueConstraint("user_id", "post_id", name="unique_user_post_like"),
    )


class Comment(Base):
    __tablename__ = "comments"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    post_id = Column(UUID(as_uuid=True), ForeignKey("posts.id", ondelete="CASCADE"), nullable=False)
    content = Column(Text, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # ORM Relationships
    user = relationship("User", back_populates="comments")
    post = relationship("Post", back_populates="comments")
