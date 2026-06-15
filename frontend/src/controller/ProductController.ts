import { Product, CreateProductDto } from '../models/Product';

export interface ControllerState {
  products: Product[];
  loading: boolean;
  error: string | null;
  successMessage: string | null;
}

type Listener = (state: ControllerState) => void;

class ProductController {
  private state: ControllerState = {
    products: [],
    loading: false,
    error: null,
    successMessage: null,
  };

  private listeners: Set<Listener> = new Set();
  private apiBaseUrl = 'http://localhost:8000/api/products';

  getState(): ControllerState {
    return this.state;
  }

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notify() {
    this.listeners.forEach((listener) => listener(this.state));
  }

  private updateState(updates: Partial<ControllerState>) {
    this.state = { ...this.state, ...updates };
    this.notify();
  }

  clearMessages() {
    this.updateState({ error: null, successMessage: null });
  }

  async fetchProducts(): Promise<void> {
    this.updateState({ loading: true, error: null });
    try {
      const response = await fetch(this.apiBaseUrl);
      if (!response.ok) {
        throw new Error('Erreur lors du chargement des produits depuis le serveur.');
      }
      const products: Product[] = await response.json();
      this.updateState({ products, loading: false });
    } catch (err: any) {
      this.updateState({
        loading: false,
        error: err.message || 'Impossible de se connecter au serveur backend.',
      });
    }
  }

  async searchProducts(query: string): Promise<void> {
    this.updateState({ loading: true, error: null });
    try {
      const url = query.trim()
        ? `${this.apiBaseUrl}/search?query=${encodeURIComponent(query)}`
        : this.apiBaseUrl;
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error('Erreur lors de la recherche des produits.');
      }
      const products: Product[] = await response.json();
      this.updateState({ products, loading: false });
    } catch (err: any) {
      this.updateState({
        loading: false,
        error: err.message || 'Erreur lors de la recherche.',
      });
    }
  }

  async createProduct(dto: CreateProductDto): Promise<boolean> {
    this.updateState({ loading: true, error: null, successMessage: null });
    try {
      const response = await fetch(this.apiBaseUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(dto),
      });
      const data = await response.json();
      if (!response.ok) {
        let errorMsg = 'Erreur lors de la création du produit';
        if (data.detail) {
          errorMsg = Array.isArray(data.detail)
            ? data.detail.map((d: any) => d.msg || JSON.stringify(d)).join(', ')
            : data.detail;
        }
        throw new Error(errorMsg);
      }
      this.updateState({
        loading: false,
        successMessage: 'Produit créé avec succès !',
      });
      await this.fetchProducts();
      return true;
    } catch (err: any) {
      this.updateState({
        loading: false,
        error: err.message || 'Erreur lors de la création du produit.',
      });
      return false;
    }
  }

  async updateProduct(id: number, dto: CreateProductDto): Promise<boolean> {
    this.updateState({ loading: true, error: null, successMessage: null });
    try {
      const response = await fetch(`${this.apiBaseUrl}/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(dto),
      });
      const data = await response.json();
      if (!response.ok) {
        let errorMsg = 'Erreur lors de la mise à jour du produit';
        if (data.detail) {
          errorMsg = Array.isArray(data.detail)
            ? data.detail.map((d: any) => d.msg || JSON.stringify(d)).join(', ')
            : data.detail;
        }
        throw new Error(errorMsg);
      }
      this.updateState({
        loading: false,
        successMessage: 'Produit mis à jour avec succès !',
      });
      await this.fetchProducts();
      return true;
    } catch (err: any) {
      this.updateState({
        loading: false,
        error: err.message || 'Erreur lors de la mise à jour du produit.',
      });
      return false;
    }
  }

  async deleteProduct(id: number): Promise<boolean> {
    this.updateState({ loading: true, error: null, successMessage: null });
    try {
      const response = await fetch(`${this.apiBaseUrl}/${id}`, {
        method: 'DELETE',
      });
      const data = await response.json();
      if (!response.ok) {
        let errorMsg = 'Erreur lors de la suppression du produit';
        if (data.detail) {
          errorMsg = Array.isArray(data.detail)
            ? data.detail.map((d: any) => d.msg || JSON.stringify(d)).join(', ')
            : data.detail;
        }
        throw new Error(errorMsg);
      }
      this.updateState({
        loading: false,
        successMessage: 'Produit supprimé avec succès !',
      });
      await this.fetchProducts();
      return true;
    } catch (err: any) {
      this.updateState({
        loading: false,
        error: err.message || 'Erreur lors de la suppression du produit.',
      });
      return false;
    }
  }

  async decrementProductQuantity(id: number, value: number = 1): Promise<boolean> {
    this.updateState({ loading: true, error: null, successMessage: null });
    try {
      const response = await fetch(`${this.apiBaseUrl}/${id}/decrement?value=${value}`, {
        method: 'POST',
      });
      const data = await response.json();
      if (!response.ok) {
        let errorMsg = 'Erreur lors de la décrémentation';
        if (data.detail) {
          errorMsg = Array.isArray(data.detail)
            ? data.detail.map((d: any) => d.msg || JSON.stringify(d)).join(', ')
            : data.detail;
        }
        throw new Error(errorMsg);
      }
      this.updateState({
        loading: false,
        successMessage: `Quantité décrémentée de ${value} avec succès !`,
      });
      await this.fetchProducts();
      return true;
    } catch (err: any) {
      this.updateState({
        loading: false,
        error: err.message || 'Erreur lors de la décrémentation.',
      });
      return false;
    }
  }
}

export const productController = new ProductController();
