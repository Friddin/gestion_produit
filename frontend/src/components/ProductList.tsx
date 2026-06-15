import React, { useState } from 'react';
import { Product } from '../models/Product';
import { productController } from '../controller/ProductController';

interface ProductListProps {
  products: Product[];
  onEdit: (product: Product) => void;
  loading: boolean;
}

export const ProductList: React.FC<ProductListProps> = ({ products, onEdit, loading }) => {
  const [decrementValues, setDecrementValues] = useState<Record<number, number>>({});

  const handleDecrement = async (id: number, value: number) => {
    const product = products.find(p => p.id === id);
    if (!product) return;

    if (value <= 0) {
      alert("La valeur à décrémenter doit être supérieure à 0.");
      return;
    }

    if (value > product.quantity) {
      alert(`Impossible de décrémenter de ${value}. Le stock actuel est de ${product.quantity}.`);
      return;
    }

    await productController.decrementProductQuantity(id, value);
    setDecrementValues(prev => ({ ...prev, [id]: 1 }));
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer ce produit ?')) {
      await productController.deleteProduct(id);
    }
  };

  const formatPrice = (price: number): string => {
    return new Intl.NumberFormat('fr-MG', {
      style: 'currency',
      currency: 'MGA',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(price);
  };

  const formatDate = (date: Date): string => {
    return new Intl.DateTimeFormat('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    }).format(new Date(date));
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div>
        </div>
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="text-center py-12">
          <svg className="mx-auto h-16 w-16 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
          </svg>
          <h3 className="mt-4 text-lg font-medium text-gray-900">Aucun produit</h3>
          <p className="mt-2 text-gray-500">Commencez par ajouter votre premier produit.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gradient-to-r from-emerald-500 to-teal-500">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">
                ID
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">
                Produit
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">
                Description
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">
                Prix
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">
                Stock
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">
                Créé le
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-white uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {products.map((product) => (
              <tr key={product.id} className="hover:bg-gray-50 transition">
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  #{product.id}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className="text-sm font-medium text-gray-900">{product.name}</span>
                </td>
                <td className="px-6 py-4">
                  <span className="text-sm text-gray-500 line-clamp-1">{product.description}</span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className="text-sm font-bold text-emerald-600">{formatPrice(product.price)}</span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center space-x-3">
                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold shadow-sm ${product.quantity > 10
                      ? 'bg-gradient-to-r from-emerald-400 to-teal-400 text-white'
                      : product.quantity > 0
                        ? 'bg-gradient-to-r from-amber-400 to-orange-400 text-white'
                        : 'bg-gradient-to-r from-red-400 to-rose-400 text-white'
                      }`}>
                      {product.quantity} {product.quantity === 1 ? 'unité' : 'unités'}
                    </span>

                    {product.quantity > 0 && (
                      <div className="flex items-center bg-gray-50 border border-teal-200 rounded-xl p-0.5 shadow-sm">
                        <input
                          type="number"
                          min="1"
                          max={product.quantity}
                          value={decrementValues[product.id] ?? 1}
                          onChange={(e) => {
                            const val = parseInt(e.target.value, 10);
                            setDecrementValues(prev => ({
                              ...prev,
                              [product.id]: isNaN(val) ? 1 : val
                            }));
                          }}
                          className="w-12 text-center text-xs border-0 bg-transparent focus:ring-0 p-1 font-semibold text-gray-700 outline-none"
                        />
                        <button
                          onClick={() => handleDecrement(product.id, decrementValues[product.id] ?? 1)}
                          className="px-2 py-1 bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 text-white font-bold text-xs rounded-lg transition shadow-sm"
                          title="Décrémenter la quantité"
                        >
                          Décrémenter
                        </button>
                      </div>
                    )}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {formatDate(product.createdAt)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                  <button
                    onClick={() => onEdit(product)}
                    className="text-emerald-600 hover:text-emerald-800 font-medium mr-4 transition"
                  >
                    Modifier
                  </button>
                  <button
                    onClick={() => handleDelete(product.id)}
                    className="text-red-500 hover:text-red-700 font-medium transition"
                  >
                    Supprimer
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
