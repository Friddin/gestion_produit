import React, { useState } from 'react';
import { CreateProductDto } from '../models/Product';
import { productController } from '../controller/ProductController';

interface ProductFormProps {
  onSuccess: () => void;
  initialData?: CreateProductDto & { id?: number };
  onCancel?: () => void;
}

export const ProductForm: React.FC<ProductFormProps> = ({ 
  onSuccess, 
  initialData,
  onCancel 
}) => {
  const [formData, setFormData] = useState<CreateProductDto>({
    name: initialData?.name || '',
    description: initialData?.description || '',
    price: initialData?.price || 0,
    quantity: initialData?.quantity || 0
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    const success = initialData?.id
      ? await productController.updateProduct(initialData.id, formData)
      : await productController.createProduct(formData);

    setIsSubmitting(false);
    
    if (success) {
      onSuccess();
      if (!initialData?.id) {
        setFormData({ name: '', description: '', price: 0, quantity: 0 });
      }
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'price' || name === 'quantity' ? parseFloat(value) || 0 : value
    }));
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-md p-6">
      <h3 className="text-xl font-semibold text-gray-800 mb-4">
        {initialData?.id ? 'Modifier le produit' : 'Ajouter un produit'}
      </h3>

      <div className="space-y-4">
        <div>
          <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
            Nom du produit *
          </label>
          <input
            type="text"
            id="name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
            className="w-full px-4 py-2 border border-teal-200 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent transition shadow-sm"
            placeholder="Ex: Ordinateur Portable"
          />
        </div>

        <div>
          <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
            Description *
          </label>
          <textarea
            id="description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            required
            rows={3}
            className="w-full px-4 py-2 border border-teal-200 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent transition resize-none shadow-sm"
            placeholder="Décrivez le produit..."
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="price" className="block text-sm font-medium text-gray-700 mb-1">
              Prix (Ar) *
            </label>
            <input
              type="number"
              id="price"
              name="price"
              value={formData.price}
              onChange={handleChange}
              required
              min="0.01"
              step="100"
              className="w-full px-4 py-2 border border-teal-200 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent transition shadow-sm"
              placeholder="0"
            />
          </div>

          <div>
            <label htmlFor="quantity" className="block text-sm font-medium text-gray-700 mb-1">
              Quantité *
            </label>
            <input
              type="number"
              id="quantity"
              name="quantity"
              value={formData.quantity}
              onChange={handleChange}
              required
              min="0"
              className="w-full px-4 py-2 border border-teal-200 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent transition shadow-sm"
              placeholder="0"
            />
          </div>
        </div>

        <div className="flex gap-3 pt-4">
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex-1 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 disabled:from-emerald-300 disabled:to-teal-300 text-white font-medium py-2 px-4 rounded-xl shadow-md hover:shadow-lg transition duration-200"
          >
            {isSubmitting ? 'Enregistrement...' : (initialData?.id ? 'Mettre à jour' : 'Ajouter')}
          </button>
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition duration-200"
            >
              Annuler
            </button>
          )}
        </div>
      </div>
    </form>
  );
};
