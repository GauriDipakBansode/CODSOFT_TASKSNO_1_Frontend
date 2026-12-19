
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError
from app.dependencies import get_current_user

from app.database import get_db
from app.models import User
from app.schemas.user import (
    UserCreate,
    UserResponse,
    UserLogin,
    TokenResponse
)
from app.schemas.user import UserUpdate
from app.security import (
    hash_password,
    verify_password,
    create_access_token,
    password_hash,
)

router = APIRouter(tags=["Authentication"])
_DUMMY_PASSWORD_HASH = password_hash.hash('portfoliohub-invalid-user-password')


# -------------------- USER REGISTRATION --------------------

@router.post(
    "/register",
    response_model=UserResponse,
    status_code=status.HTTP_201_CREATED
)
def register_user(
    user: UserCreate,
    db: Session = Depends(get_db)
):
    email = str(user.email).strip().lower()

    existing_user = db.query(User).filter(
        User.email == email
    ).first()

    if existing_user:
        raise HTTPException(
            status_code=409,
            detail="Email is already registered."
        )

    hashed_password = hash_password(user.password)

    new_user = User(
        full_name=user.full_name.strip(),
        email=email,
        hashed_password=hashed_password
    )

    db.add(new_user)

    try:
        db.commit()
        db.refresh(new_user)
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="Email is already registered."
        )

    return new_user


# -------------------- USER LOGIN --------------------

@router.post(
    "/login",
    response_model=TokenResponse,
    status_code=status.HTTP_200_OK
)
def login_user(
    user: UserLogin,
    db: Session = Depends(get_db)
):
    # Find the registered user by email
    email = str(user.email).strip().lower()

    existing_user = db.query(User).filter(
        User.email == email
    ).first()

    # Check whether the user exists and password is correct
    password_matches = verify_password(
        user.password,
        existing_user.hashed_password if existing_user else _DUMMY_PASSWORD_HASH,
    )
    if existing_user is None or not password_matches:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password.",
            headers={"WWW-Authenticate": "Bearer"}
        )

    # Generate JWT access token
    access_token = create_access_token(
        data={"sub": str(existing_user.id)}
    )

    return {
        "access_token": access_token,
        "token_type": "bearer"
    }


# -------------------- GET CURRENT USER --------------------

@router.get(
    "/me",
    response_model=UserResponse
)
def get_logged_in_user(
    current_user: User = Depends(get_current_user)
):
    return current_user


@router.patch('/me', response_model=UserResponse)
def update_logged_in_user(
    user_data: UserUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    current_user.full_name = user_data.full_name
    db.commit()
    db.refresh(current_user)
    return current_user
