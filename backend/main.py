import sys
import os

# Append current directory path to python sys.path for seamless relative package import resolution
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

# Database setup configurations
from database import engine, Base
# Import all functional endpoint controllers
from routers import auth, users, posts, products, b2b, memberships, search
from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException as StarletteHTTPException

# Ensure all 8 system tables and their constraint matrices are generated in PostgreSQL on boot
try:
    Base.metadata.create_all(bind=engine)
    print("PostgreSQL Schemas successfully compiled and synchronized via SQLAlchemy Engine.")
except Exception as err:
    print(f"Warning: Database compilation bypassed or offline: {err}")

app = FastAPI(
    title="DesignDrop API Spec",
    description="Backend orchestration module powering the Elite Fashion Designer Atelier social circles, e-commerce boutique purchases, and bespoke B2B manufacturing suit workflows.",
    version="1.0.0"
)

# Global custom exception handlers for 404 and 500 errors
@app.exception_handler(StarletteHTTPException)
async def custom_http_exception_handler(request: Request, exc: StarletteHTTPException):
    if exc.status_code == 404:
        return JSONResponse(
            status_code=404,
            content={"detail": exc.detail or "DesignDrop: The requested resource was not found."}
        )
    return JSONResponse(
        status_code=exc.status_code,
        content={"detail": exc.detail}
    )

@app.exception_handler(Exception)
async def custom_validation_exception_handler(request: Request, exc: Exception):
    print(f"Unhandled system error encountered: {exc}")
    # Return 500 error
    return JSONResponse(
        status_code=500,
        content={"detail": "DesignDrop: An internal system exception has occurred. Please contact devops team."}
    )

# CORS middleware enabling clients from custom domains (Vercel, Netlify, AI Studio iframe) to query API routes
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount Routers under standard prefix namespaces complete with clear tags categorizing system capabilities
app.include_router(auth.router, prefix="/api/auth", tags=["1. Authentication Pipeline"])
app.include_router(users.router, prefix="/api/users", tags=["2. User Identity Registry"])
app.include_router(posts.router, prefix="/api/posts", tags=["3. Social Lookbook Portfolios"])
app.include_router(products.router, prefix="/api/products", tags=["4. Designer Boutique E-Commerce"])
app.include_router(b2b.router, prefix="/api/b2b", tags=["5. Advanced B2B Custom Suits Portal"])
app.include_router(memberships.router, prefix="/api/memberships", tags=["6. Premium Billing Memberships"])
app.include_router(search.router, prefix="/api/search", tags=["7. Custom Search Engine"])

@app.get("/")
def read_root():
    """
    Standard healthy ping check endpoint representing API status coordinates.
    """
    return {
        "status": "online",
        "service": "DesignDrop Backend API Orchestration Engine",
        "documentation": "/docs"
    }
