"""User model for authentication and role-based access."""

import enum
from datetime import datetime

from sqlalchemy import Column, DateTime, Enum, Integer, String

from app.database import Base


class UserRole(str, enum.Enum):
  ADMIN = "admin"
  CUSTOMER = "customer"


class User(Base):
  __tablename__ = "users"

  id = Column(Integer, primary_key=True, index=True)
  full_name = Column(String(100), nullable=False)
  email = Column(String(150), unique=True, index=True, nullable=False)
  password_hash = Column(String(255), nullable=False)
  role = Column(Enum(UserRole), default=UserRole.CUSTOMER, nullable=False)
  created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
