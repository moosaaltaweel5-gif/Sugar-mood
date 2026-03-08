import React, { useState, useEffect, useRef } from 'react';
import { X, Plus, Image as ImageIcon, Loader2, Trash2, Upload } from 'lucide-react';
import { Product } from '../types';
import { GoogleGenAI } from "@google/genai";

interface AddProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (product: Product) => void;
  onUpdate: (product: Product) => void;
  onDelete: (id: string) => void;
  editingProduct?: Product | null;
}

export default function AddProductModal({ isOpen, onClose, onAdd, onUpdate, onDelete, editingProduct }: AddProductModalProps) {
  const [name, setName] = useState('');
  const [category, setCategory] = useState<'cake' | 'cookie'>('cake');
  const [price, setPrice] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editingProduct) {
      setName(editingProduct.name);
      setCategory(editingProduct.category);
      setPrice(editingProduct.price.toString());
      setDescription(editingProduct.description);
      setImageUrl(editingProduct.imageUrl);
    } else {
      setName('');
      setCategory('cake');
      setPrice('');
      setDescription('');
      setImageUrl('');
    }
  }, [editingProduct, isOpen]);

  if (!isOpen) return null;

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    const formData = new FormData();
    formData.append('image', file);

    try {
      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });
      const data = await response.json();
      if (data.imageUrl) {
        setImageUrl(data.imageUrl);
      }
    } catch (error) {
      console.error("Upload failed:", error);
    } finally {
      setIsUploading(false);
    }
  };

  const handleGenerateDescription = async () => {
    if (!name) return;
    setIsGenerating(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Write a short, mouth-watering, boutique bakery description for a ${category} named "${name}". Keep it under 20 words.`,
      });
      setDescription(response.text || '');
    } catch (error) {
      console.error("Failed to generate description:", error);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const productData: Product = {
      id: editingProduct ? editingProduct.id : Math.random().toString(36).substr(2, 9),
      name,
      category,
      price: parseFloat(price),
      description,
      imageUrl: imageUrl || `https://picsum.photos/seed/${name}/800/800`,
    };
    
    if (editingProduct) {
      onUpdate(productData);
    } else {
      onAdd(productData);
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="bg-white rounded-3xl w-full max-w-md overflow-hidden shadow-2xl animate-in fade-in zoom-in duration-200">
        <div className="p-6 border-b border-gray-100 flex justify-between items-center">
          <h2 className="text-2xl font-serif font-semibold">{editingProduct ? 'Update Sweet' : 'Insert New Sweet'}</h2>
          <div className="flex items-center gap-2">
            {editingProduct && (
              <button 
                type="button"
                onClick={() => {
                  if (confirm('Are you sure you want to remove this sweet?')) {
                    onDelete(editingProduct.id);
                    onClose();
                  }
                }}
                className="p-2 hover:bg-red-50 text-red-500 rounded-full transition-colors"
                title="Remove Sweet"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            )}
            <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1">Name</label>
            <input
              required
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-brand-olive focus:border-transparent outline-none transition-all"
              placeholder="e.g. Velvet Rose Cake"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as 'cake' | 'cookie')}
                className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-brand-olive focus:border-transparent outline-none transition-all appearance-none bg-white"
              >
                <option value="cake">Cake</option>
                <option value="cookie">Cookie</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1">Price ($)</label>
              <input
                required
                type="number"
                step="0.01"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-brand-olive focus:border-transparent outline-none transition-all"
                placeholder="0.00"
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500">Description</label>
              <button
                type="button"
                onClick={handleGenerateDescription}
                disabled={!name || isGenerating}
                className="text-[10px] font-bold text-brand-clay hover:text-brand-olive disabled:opacity-50 flex items-center gap-1"
              >
                {isGenerating ? <Loader2 className="w-3 h-3 animate-spin" /> : <Plus className="w-3 h-3" />}
                AI SUGGEST
              </button>
            </div>
            <textarea
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-brand-olive focus:border-transparent outline-none transition-all h-24 resize-none"
              placeholder="Describe the mood of this sweet..."
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2">Product Photo</label>
            <div className="space-y-3">
              {imageUrl ? (
                <div className="relative group aspect-video rounded-2xl overflow-hidden border border-gray-100 bg-gray-50">
                  <img src={imageUrl} alt="Preview" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="p-3 bg-white rounded-full text-brand-olive hover:scale-110 transition-transform shadow-lg"
                      title="Change Photo"
                    >
                      <Upload className="w-5 h-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setImageUrl('')}
                      className="p-3 bg-white rounded-full text-red-500 hover:scale-110 transition-transform shadow-lg"
                      title="Remove Photo"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isUploading}
                  className="w-full aspect-video rounded-2xl border-2 border-dashed border-gray-200 flex flex-col items-center justify-center gap-3 text-gray-400 hover:border-brand-olive hover:text-brand-olive transition-all bg-gray-50/50"
                >
                  {isUploading ? (
                    <Loader2 className="w-8 h-8 animate-spin" />
                  ) : (
                    <>
                      <div className="p-4 bg-white rounded-full shadow-sm">
                        <ImageIcon className="w-8 h-8" />
                      </div>
                      <span className="text-sm font-medium">Choose from Gallery</span>
                    </>
                  )}
                </button>
              )}
              
              <div className="relative">
                <input
                  type="url"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-brand-olive focus:border-transparent outline-none transition-all text-sm"
                  placeholder="Or paste an image URL..."
                />
                <ImageIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              </div>

              <input 
                type="file"
                ref={fileInputRef}
                onChange={handleFileUpload}
                className="hidden"
                accept="image/*"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-brand-olive text-white py-4 rounded-2xl font-bold text-lg hover:bg-opacity-90 transition-all shadow-xl shadow-brand-olive/20 mt-4"
          >
            {editingProduct ? 'Update Sweet' : 'Insert into Collection'}
          </button>
        </form>
      </div>
    </div>
  );
}
