from fastapi import APIRouter, HTTPException, Query, status
from typing import List, Dict, Any
from app.models.product import Product, ProductCreate, ProductUpdate
from app.service.product_service import product_service

router = APIRouter(prefix="/api/products", tags=["Products"])

@router.get("", response_model=List[Product])
def get_products():
    return product_service.get_all_products()

@router.get("/search", response_model=List[Product])
def search_products(query: str = Query("", description="Terme à rechercher dans le nom ou la description")):
    return product_service.search_products(query)

@router.get("/{product_id}", response_model=Product)
def get_product(product_id: int):
    try:
        product = product_service.get_product_by_id(product_id)
        if not product:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Produit avec l'ID {product_id} non trouvé"
            )
        return product
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )

@router.post("", response_model=Product, status_code=status.HTTP_201_CREATED)
def create_product(dto: ProductCreate):
    result = product_service.create_product(dto)
    if not result["success"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=result["errors"]
        )
    return result["product"]

@router.put("/{product_id}", response_model=Product)
def update_product(product_id: int, dto: ProductUpdate):
    result = product_service.update_product(product_id, dto)
    if not result["success"]:
        if "Produit non trouvé" in result["errors"]:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=result["errors"]
            )
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=result["errors"]
        )
    return result["product"]

@router.delete("/{product_id}", status_code=status.HTTP_200_OK)
def delete_product(product_id: int):
    result = product_service.delete_product(product_id)
    if not result["success"]:
        if "Produit non trouvé" in result["errors"]:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=result["errors"]
            )
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=result["errors"]
        )
    return {"message": "Produit supprimé avec succès"}

@router.post("/{product_id}/decrement", response_model=Product)
def decrement_product_quantity(product_id: int, value: int = Query(1, description="Valeur à décrémenter")):
    result = product_service.decrement_quantity(product_id, value)
    if not result["success"]:
        if "Produit non trouvé" in result["errors"]:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=result["errors"]
            )
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=result["errors"]
        )
    return result["product"]

