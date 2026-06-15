import os
import json
import threading
from datetime import datetime, timezone
from typing import List, Optional, Dict, Any
from app.models.product import Product, ProductCreate, ProductUpdate

class ProductRepository:
    def __init__(self, filename: str = "products_db.json"):

        base_dir = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
        self.filepath = os.path.join(base_dir, filename)
        self.lock = threading.Lock()
        

        if not os.path.exists(self.filepath):
            self._save_all([])
        else:
            try:
                with open(self.filepath, "r", encoding="utf-8") as f:
                    json.load(f)
            except (json.JSONDecodeError, IOError):
                self._save_all([])

    def _load_all(self) -> List[Dict[str, Any]]:
        with self.lock:
            try:
                with open(self.filepath, "r", encoding="utf-8") as f:
                    return json.load(f)
            except (FileNotFoundError, json.JSONDecodeError):
                return []

    def _save_all(self, data: List[Dict[str, Any]]) -> None:
        with open(self.filepath, "w", encoding="utf-8") as f:
            json.dump(data, f, ensure_ascii=False, indent=2)

    def _generate_id(self, products: List[Dict[str, Any]]) -> int:
        if not products:
            return 1
        return max(p["id"] for p in products) + 1

    def find_all(self) -> List[Product]:
        raw_products = self._load_all()
        products = []
        for p in raw_products:
            created_at_val = p.get("createdAt")
            if isinstance(created_at_val, str):
                try:
                    # Parse ISO format (handling Z as UTC)
                    dt = datetime.fromisoformat(created_at_val.replace("Z", "+00:00"))
                except ValueError:
                    dt = datetime.now(timezone.utc)
            else:
                dt = datetime.now(timezone.utc)
            
            products.append(Product(
                id=p["id"],
                name=p["name"],
                description=p["description"],
                price=float(p["price"]),
                quantity=int(p["quantity"]),
                createdAt=dt
            ))
        return products

    def find_by_id(self, product_id: int) -> Optional[Product]:
        products = self.find_all()
        for p in products:
            if p.id == product_id:
                return p
        return None

    def create(self, dto: ProductCreate) -> Product:
        created_at_dt = datetime.now(timezone.utc)
        created_at_str = created_at_dt.isoformat()
        
        with self.lock:
            raw_products = []
            try:
                with open(self.filepath, "r", encoding="utf-8") as f:
                    raw_products = json.load(f)
            except (FileNotFoundError, json.JSONDecodeError):
                pass
            
            new_id = self._generate_id(raw_products)
            new_raw = {
                "id": new_id,
                "name": dto.name,
                "description": dto.description,
                "price": dto.price,
                "quantity": dto.quantity,
                "createdAt": created_str if (created_str := created_at_str.replace("+00:00", "Z")) else created_at_str
            }
            
            raw_products.append(new_raw)
            self._save_all(raw_products)
            
        return Product(
            id=new_id,
            name=dto.name,
            description=dto.description,
            price=dto.price,
            quantity=dto.quantity,
            createdAt=created_at_dt
        )

    def update(self, product_id: int, dto: ProductUpdate) -> Optional[Product]:
        with self.lock:
            raw_products = []
            try:
                with open(self.filepath, "r", encoding="utf-8") as f:
                    raw_products = json.load(f)
            except (FileNotFoundError, json.JSONDecodeError):
                return None
                
            found_idx = -1
            for i, p in enumerate(raw_products):
                if p["id"] == product_id:
                    found_idx = i
                    break
                    
            if found_idx == -1:
                return None
                
            target = raw_products[found_idx]
            if dto.name is not None:
                target["name"] = dto.name
            if dto.description is not None:
                target["description"] = dto.description
            if dto.price is not None:
                target["price"] = dto.price
            if dto.quantity is not None:
                target["quantity"] = dto.quantity
                
            self._save_all(raw_products)
            
            created_at_val = target.get("createdAt")
            if isinstance(created_at_val, str):
                try:
                    dt = datetime.fromisoformat(created_at_val.replace("Z", "+00:00"))
                except ValueError:
                    dt = datetime.now(timezone.utc)
            else:
                dt = datetime.now(timezone.utc)
                
            return Product(
                id=target["id"],
                name=target["name"],
                description=target["description"],
                price=float(target["price"]),
                quantity=int(target["quantity"]),
                createdAt=dt
            )

    def delete(self, product_id: int) -> bool:
        with self.lock:
            raw_products = []
            try:
                with open(self.filepath, "r", encoding="utf-8") as f:
                    raw_products = json.load(f)
            except (FileNotFoundError, json.JSONDecodeError):
                return False
                
            original_len = len(raw_products)
            filtered = [p for p in raw_products if p["id"] != product_id]
            
            if len(filtered) == original_len:
                return False
                
            self._save_all(filtered)
            return True

product_repository = ProductRepository()
