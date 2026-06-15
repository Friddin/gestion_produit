import React, { useEffect, useState } from 'react';
import { productController } from './controller/ProductController';
import { ProductForm } from './components/ProductForm';
import { ProductList } from './components/ProductList';
import { Product, CreateProductDto } from './models/Product';

function App() {
  const [controllerState, setControllerState] = useState(productController.getState());
  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    // Initialiser le contrôleur et charger les produits
    productController.fetchProducts();

    // S'abonner aux changements d'état
    const unsubscribe = productController.subscribe((state) => {
      setControllerState(state);
    });

    return () => unsubscribe();
  }, []);

  const handleFormSuccess = () => {
    setShowForm(false);
    setEditingProduct(null);
    productController.fetchProducts();
  };

  const handleEdit = (product: Product) => {
    setEditingProduct(product);
    setShowForm(true);
  };

  const handleCancelEdit = () => {
    setEditingProduct(null);
    setShowForm(false);
  };

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const query = e.target.value;
    setSearchQuery(query);

    // Debounce la recherche
    const timeoutId = setTimeout(() => {
      productController.searchProducts(query);
    }, 300);

    return () => clearTimeout(timeoutId);
  };

  const getTotalValue = (): number => {
    return controllerState.products.reduce((total, p) => total + (p.price * p.quantity), 0);
  };

  const getTotalProducts = (): number => {
    return controllerState.products.reduce((total, p) => total + p.quantity, 0);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-100">
      {/* Header */}
      <header className="bg-gradient-to-r from-emerald-600 to-teal-600 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="bg-white/20 backdrop-blur-sm p-2 rounded-lg">
                <svg className="h-8 w-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                </svg>
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white">Gestion de Produits - Madagascar</h1>
                <p className="text-sm text-emerald-100">Application de gestion commerciale - Architecture Controller/Service/Repository</p>
              </div>
            </div>
            <button
              onClick={() => {
                setEditingProduct(null);
                setShowForm(!showForm);
                productController.clearMessages();
              }}
              className="bg-orange-500 hover:bg-orange-600 text-white font-medium py-2 px-6 rounded-lg shadow-md hover:shadow-lg transition duration-200 flex items-center space-x-2"
            >
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              <span>{showForm ? 'Fermer' : 'Nouveau Produit'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Messages */}
        {(controllerState.error || controllerState.successMessage) && (
          <div className={`mb-6 p-4 rounded-lg ${controllerState.error
            ? 'bg-red-50 border border-red-200 text-red-700'
            : 'bg-green-50 border border-green-200 text-green-700'
            }`}>
            <div className="flex items-center justify-between">
              <span>{controllerState.error || controllerState.successMessage}</span>
              <button
                onClick={() => productController.clearMessages()}
                className="text-current opacity-70 hover:opacity-100"
              >
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>
        )}

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center">
              <div className="bg-gradient-to-br from-emerald-400 to-teal-500 p-3 rounded-xl shadow-md">
                <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm text-gray-500">Total Produits</p>
                <p className="text-2xl font-bold text-gray-900">{controllerState.products.length}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center">
              <div className="bg-gradient-to-br from-amber-400 to-orange-500 p-3 rounded-xl shadow-md">
                <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm text-gray-500">Stock Total</p>
                <p className="text-2xl font-bold text-gray-900">{getTotalProducts()} unités</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center">
              <div className="bg-gradient-to-br from-violet-400 to-purple-500 p-3 rounded-xl shadow-md">
                <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm text-gray-500">Valeur du Stock</p>
                <p className="text-2xl font-bold text-gray-900">
                  {new Intl.NumberFormat('fr-MG', { style: 'currency', currency: 'MGA', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(getTotalValue())}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Form Section */}
        {showForm && (
          <div className="mb-8">
            <ProductForm
              onSuccess={handleFormSuccess}
              initialData={editingProduct ? {
                ...editingProduct,
                createdAt: editingProduct.createdAt
              } as unknown as CreateProductDto & { id?: number } : undefined}
              onCancel={editingProduct ? handleCancelEdit : undefined}
            />
          </div>
        )}

        {/* Search and List Section */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-gray-800">Liste des Produits</h2>
            <div className="relative">
              <input
                type="text"
                placeholder="Rechercher un produit..."
                value={searchQuery}
                onChange={handleSearch}
                className="pl-10 pr-4 py-2 border border-teal-200 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent transition w-64 shadow-sm"
              />
              <svg className="absolute left-3 top-2.5 h-5 w-5 text-teal-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
          </div>

          <ProductList
            products={controllerState.products}
            onEdit={handleEdit}
            loading={controllerState.loading}
          />
        </div>

        {/* Architecture Info */}
        <div className="mt-12 bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Architecture de l'Application</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-gradient-to-r from-emerald-50 to-teal-50 rounded-xl p-4 border-l-4 border-emerald-500">
              <h4 className="font-medium text-emerald-900">Repository</h4>
              <p className="text-sm text-emerald-700 mt-1">
                Couche d'accès aux données. Gère la persistance (localStorage) et les opérations CRUD.
              </p>
            </div>
            <div className="bg-gradient-to-r from-amber-50 to-orange-50 rounded-xl p-4 border-l-4 border-amber-500">
              <h4 className="font-medium text-amber-900">Service</h4>
              <p className="text-sm text-amber-700 mt-1">
                Couche métier. Contient la logique métier et les validations des données.
              </p>
            </div>
            <div className="bg-gradient-to-r from-violet-50 to-purple-50 rounded-xl p-4 border-l-4 border-violet-500">
              <h4 className="font-medium text-violet-900">Controller</h4>
              <p className="text-sm text-violet-700 mt-1">
                Couche de contrôle. Coordonne entre l'UI et le Service, gère l'état de l'application.
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-gradient-to-r from-emerald-600 to-teal-600 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <p className="text-center text-emerald-100 text-sm">
            Application de Gestion de Produits - Madagascar 🇲🇬 - Architecture Controller/Service/Repository
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;
