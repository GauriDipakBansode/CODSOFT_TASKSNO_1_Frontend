import os
from datetime import datetime, timedelta, timezone
from pathlib import Path

import jwt
from dotenv import load_dotenv
from pwdlib import PasswordHash

# Resolve backend/.env from this file, not from the shell's current directory.
BACKEND_ENV_FILE = Path(__file__).resolve().parents[1] / '.env'
load_dotenv(dotenv_path=BACKEND_ENV_FILE)

SECRET_KEY = os.getenv('JWT_SECRET_KEY')
if not SECRET_KEY:
    raise RuntimeError(
        'JWT_SECRET_KEY is missing. Add it to backend/.env before starting the API.'
    )
if len(SECRET_KEY.encode('utf-8')) < 32 or SECRET_KEY.startswith('replace-with-'):
    raise RuntimeError(
        'JWT_SECRET_KEY must be a private random value with at least 32 bytes.'
    )

ALGORITHM = 'HS256'
JWT_ISSUER = os.getenv('JWT_ISSUER', 'portfoliohub-api')
try:
    ACCESS_TOKEN_EXPIRE_MINUTES = int(os.getenv('ACCESS_TOKEN_EXPIRE_MINUTES', '30'))
except ValueError as error:
    raise RuntimeError('ACCESS_TOKEN_EXPIRE_MINUTES must be a whole number.') from error
if ACCESS_TOKEN_EXPIRE_MINUTES < 1 or ACCESS_TOKEN_EXPIRE_MINUTES > 1440:
    raise RuntimeError('ACCESS_TOKEN_EXPIRE_MINUTES must be between 1 and 1440.')

password_hash = PasswordHash.recommended()


def hash_password(password: str) -> str:
    return password_hash.hash(password)


def verify_password(plain_password: str, hashed_password: str) -> bool:
    return password_hash.verify(plain_password, hashed_password)


def create_access_token(data: dict) -> str:
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + timedelta(
        minutes=ACCESS_TOKEN_EXPIRE_MINUTES
    )
    to_encode.update({'exp': expire, 'iss': JWT_ISSUER})

    return jwt.encode(
        to_encode,
        SECRET_KEY,
        algorithm=ALGORITHM
    )


def decode_access_token(token: str):
    try:
        return jwt.decode(
            token,
            SECRET_KEY,
            algorithms=[ALGORITHM],
            issuer=JWT_ISSUER,
            options={'require': ['exp', 'iss', 'sub']},
        )
    except jwt.InvalidTokenError:
        return None
