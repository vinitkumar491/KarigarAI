import React, { useState } from 'react';
import { X, Save, Edit3 } from 'lucide-react';
import { Product } from '../types';
import { ImageUpload } from './ImageUpload';

interface EditProductModalProps {
  product: Product;
  isHi: boolean;
  onClose: () => void;
  onSave: (updatedProduct: Product) => void;
}

export const EditProductModal: React.FC<EditProductModalProps> = ({ product, isHi, onClose, onSave }) => {
  const [formData, setFormData] = useState({
    name: product.name,
    hindiName: product.hindiName || '',
    price: product.price,
    quantity: product.quantity,
    description: product.description || '',
    hindiDescription: product.hindiDescription || '',
    originalImage: product.originalImage || '',
    enhancedImage: product.enhancedImage || '',
  });

  const [isSaving, setIsSaving] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'price' || name === 'quantity' ? Number(value) : value
    }));
  };

  const handleImageUploaded = (url: string) => {
    setFormData(prev => ({
      ...prev,
      originalImage: url,
      enhancedImage: url // Fallback
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    const updatedProduct = {
      ...product,
      ...formData,
      imageGallery: [formData.originalImage]
    };
    onSave(updatedProduct);
  };

  return (
    <div className="fixed inset-0 z-[100] bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-50 w-full max-w-2xl rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
        <div className="bg-white border-b border-slate-200 p-4 sm:p-6 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-teal-100 text-teal-700 p-2 rounded-xl">
              <Edit3 className="w-5 h-5" />
            </div>
            <h2 className="text-xl font-bold text-slate-800">
              {isHi ? 'उत्पाद संपादित करें' : 'Edit Product Details'}
            </h2>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 sm:p-6 overflow-y-auto">
          <form id="edit-product-form" onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="text-sm font-semibold text-slate-700 block mb-1">
                {isHi ? 'उत्पाद चित्र' : 'Product Image'}
              </label>
              <ImageUpload
                currentImageUrl={formData.originalImage}
                onImageUploaded={handleImageUploaded}
                label={isHi ? 'नया चित्र अपलोड करें' : 'Upload New Image'}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-semibold text-slate-700 block mb-1">
                  {isHi ? 'उत्पाद का नाम (English)' : 'Product Name (English)'}
                </label>
                <input
                  type="text"
                  name="name"
                  required
                  value={formData.name}
                  onChange={handleChange}
                  className="w-full border border-slate-300 rounded-xl p-3 focus:ring-2 focus:ring-teal-500 outline-hidden"
                />
              </div>
              <div>
                <label className="text-sm font-semibold text-slate-700 block mb-1">
                  {isHi ? 'उत्पाद का नाम (Hindi)' : 'Product Name (Hindi)'}
                </label>
                <input
                  type="text"
                  name="hindiName"
                  value={formData.hindiName}
                  onChange={handleChange}
                  className="w-full border border-slate-300 rounded-xl p-3 focus:ring-2 focus:ring-teal-500 outline-hidden"
                />
              </div>
              <div>
                <label className="text-sm font-semibold text-slate-700 block mb-1">
                  {isHi ? 'कीमत (₹)' : 'Price (₹)'}
                </label>
                <input
                  type="number"
                  name="price"
                  required
                  min="0"
                  value={formData.price}
                  onChange={handleChange}
                  className="w-full border border-slate-300 rounded-xl p-3 focus:ring-2 focus:ring-teal-500 outline-hidden font-bold text-teal-700"
                />
              </div>
              <div>
                <label className="text-sm font-semibold text-slate-700 block mb-1">
                  {isHi ? 'उपलब्ध मात्रा' : 'Available Stock Quantity'}
                </label>
                <input
                  type="number"
                  name="quantity"
                  required
                  min="0"
                  value={formData.quantity}
                  onChange={handleChange}
                  className="w-full border border-slate-300 rounded-xl p-3 focus:ring-2 focus:ring-teal-500 outline-hidden"
                />
              </div>
            </div>

            <div>
              <label className="text-sm font-semibold text-slate-700 block mb-1">
                {isHi ? 'विवरण (English)' : 'Description (English)'}
              </label>
              <textarea
                name="description"
                rows={3}
                value={formData.description}
                onChange={handleChange}
                className="w-full border border-slate-300 rounded-xl p-3 focus:ring-2 focus:ring-teal-500 outline-hidden"
              />
            </div>
            <div>
              <label className="text-sm font-semibold text-slate-700 block mb-1">
                {isHi ? 'विवरण (Hindi)' : 'Description (Hindi)'}
              </label>
              <textarea
                name="hindiDescription"
                rows={3}
                value={formData.hindiDescription}
                onChange={handleChange}
                className="w-full border border-slate-300 rounded-xl p-3 focus:ring-2 focus:ring-teal-500 outline-hidden"
              />
            </div>
          </form>
        </div>

        <div className="bg-white border-t border-slate-200 p-4 sm:p-6 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer"
          >
            {isHi ? 'रद्द करें' : 'Cancel'}
          </button>
          <button
            type="submit"
            form="edit-product-form"
            disabled={isSaving}
            className="flex items-center gap-2 bg-teal-600 hover:bg-teal-700 text-white px-6 py-2.5 rounded-xl font-bold transition-all shadow-md shadow-teal-600/20 disabled:opacity-50 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>{isSaving ? (isHi ? 'सहेज रहा है...' : 'Saving...') : (isHi ? 'बदलाव सहेजें' : 'Save Changes')}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
