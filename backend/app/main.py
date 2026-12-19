import os

from dotenv import load_dotenv
from fastapi import FastAPI, Response, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text
from starlette.middleware.trustedhost import TrustedHostMiddleware

from app.database import engine
from app.routers import auth, portfolio, public, templates, content

load_dotenv()

app = FastAPI(
    title="PortfolioHub API",
    description="Backend API for PortfolioHub",
    version="1.0.0",
)

origins = [
    origin.strip()
    for origin in os.getenv(
        "FRONTEND_ORIGINS",
        "http://localhost:5173,http://127.0.0.1:5173",
    ).split(",")
    if origin.strip()
]
trusted_hosts = [
    host.strip()
    for host in os.getenv(
        "TRUSTED_HOSTS", "localhost,127.0.0.1,testserver"
    ).split(",")
    if host.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=False,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type"],
)
app.add_middleware(TrustedHostMiddleware, allowed_hosts=trusted_hosts)


@app.middleware("http")
async def add_security_headers(request, call_next):
    response: Response = await call_next(request)
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    return response


app.include_router(auth.router)
app.include_router(portfolio.router)
app.include_router(public.router)
app.include_router(templates.router)
app.include_router(content.router)


@app.get("/", tags=["System"])
def home():
    return {"message": "PortfolioHub API", "status": "running"}


@app.get("/health", tags=["System"])
def health_check():
    """Liveness check; does not depend on external services."""
    return {"status": "healthy"}


@app.get("/health/ready", tags=["System"])
def readiness_check(response: Response):
    """Readiness check that verifies the configured database is reachable."""
    try:
        with engine.connect() as connection:
            connection.execute(text("SELECT 1"))
    except Exception:
        response.status_code = status.HTTP_503_SERVICE_UNAVAILABLE
        return {"status": "not_ready", "database": "unavailable"}

    return {"status": "ready", "database": "available"}
