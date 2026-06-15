from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.controller.product_controller import router as product_router

app = FastAPI(
    title="Gestion de Produits API",
    description="Backend en Python (FastAPI) pour l'application de gestion de produits",
    version="1.0.0"
)

# Configure CORS to allow frontend applications to request resources
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register endpoints from the controller
app.include_router(product_router)

@app.get("/")
def read_root():
    return {
        "message": "Bienvenue sur l'API de Gestion de Produits",
        "docs": "/docs"
    }
