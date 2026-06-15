from typing import List, Optional, Dict, Any, Tuple
from app.models.product import Product, ProductCreate, ProductUpdate
from app.repository.product_repository import product_repository

class ProductService:
    def validate_product(self, dto: ProductCreate) -> Tuple[bool, List[str]]:
        errors = []
        if not dto.name or not dto.name.strip():
            errors.append("Le nom du produit est requis")
        elif len(dto.name) < 2:
            errors.append("Le nom doit contenir au moins 2 caractères")

        if not dto.description or not dto.description.strip():
            errors.append("La description est requise")

        if dto.price <= 0:
            errors.append("Le prix doit être supérieur à 0")

        if dto.quantity < 0:
            errors.append("La quantité ne peut pas être négative")

        return len(errors) == 0, errors

    def get_all_products(self) -> List[Product]:
        return product_repository.find_all()

    def get_product_by_id(self, product_id: int) -> Optional[Product]:
        if product_id <= 0:
            raise ValueError("ID invalide")
        return product_repository.find_by_id(product_id)

    def create_product(self, dto: ProductCreate) -> Dict[str, Any]:
        is_valid, errors = self.validate_product(dto)
        if not is_valid:
            return {"success": False, "errors": errors}
            
        try:
            product = product_repository.create(dto)
            return {"success": True, "product": product}
        except Exception:
            return {"success": False, "errors": ["Erreur lors de la création du produit"]}

    def update_product(self, product_id: int, dto: ProductUpdate) -> Dict[str, Any]:
        if product_id <= 0:
            return {"success": False, "errors": ["ID invalide"]}
            
        existing = product_repository.find_by_id(product_id)
        if not existing:
            return {"success": False, "errors": ["Produit non trouvé"]}
            
        errors = []
        if dto.name is not None and len(dto.name.strip()) < 2:
            errors.append("Le nom doit contenir au moins 2 caractères")
        if dto.price is not None and dto.price <= 0:
            errors.append("Le prix doit être supérieur à 0")
        if dto.quantity is not None and dto.quantity < 0:
            errors.append("La quantité ne peut pas être négative")
            
        if errors:
            return {"success": False, "errors": errors}
            
        try:
            updated = product_repository.update(product_id, dto)
            if not updated:
                return {"success": False, "errors": ["Produit non trouvé"]}
            return {"success": True, "product": updated}
        except Exception:
            return {"success": False, "errors": ["Erreur lors de la mise à jour du produit"]}

    def delete_product(self, product_id: int) -> Dict[str, Any]:
        if product_id <= 0:
            return {"success": False, "errors": ["ID invalide"]}
            
        try:
            deleted = product_repository.delete(product_id)
            if not deleted:
                return {"success": False, "errors": ["Produit non trouvé"]}
            return {"success": True}
        except Exception:
            return {"success": False, "errors": ["Erreur lors de la suppression du produit"]}

    def decrement_quantity(self, product_id: int, value: int = 1) -> Dict[str, Any]:
        if product_id <= 0:
            return {"success": False, "errors": ["ID invalide"]}
        if value <= 0:
            return {"success": False, "errors": ["La valeur à décrémenter doit être positive"]}
            
        existing = product_repository.find_by_id(product_id)
        if not existing:
            return {"success": False, "errors": ["Produit non trouvé"]}
            
        new_quantity = existing.quantity - value
        if new_quantity < 0:
            return {"success": False, "errors": [f"La quantité ne peut pas être négative (Stock actuel: {existing.quantity})"]}
            
        dto = ProductUpdate(quantity=new_quantity)
        try:
            updated = product_repository.update(product_id, dto)
            if not updated:
                return {"success": False, "errors": ["Produit non trouvé"]}
            return {"success": True, "product": updated}
        except Exception:
            return {"success": False, "errors": ["Erreur lors de la décrémentation de la quantité"]}


    def search_products(self, query: str) -> List[Product]:
        all_products = product_repository.find_all()
        if not query or not query.strip():
            return all_products
            
        lower_query = query.lower()
        return [
            p for p in all_products
            if lower_query in p.name.lower() or lower_query in p.description.lower()
        ]

product_service = ProductService()
