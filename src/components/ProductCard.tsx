import React from 'react';
import { Product } from '../types';
import { ShoppingBag, Edit3 } from 'lucide-react';
import { motion } from 'motion/react';

interface ProductCardProps {
  product: Product;
  onAddToCart: (product: Product) => void;
  onEdit?: (product: Product) => void;
  isAdmin?: boolean;
}

const ProductCard: React.FC<ProductCardProps> = ({ product, onAddToCart, onEdit, isAdmin }) => {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="group bg-white rounded-[2rem] overflow-hidden shadow-sm hover:shadow-xl transition-all duration-500 border border-black/5"
    >
      <div className="aspect-square overflow-hidden relative">
        <img
          src={product.imageUrl}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
          referrerPolicy="no-referrer"
        />
        <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-md px-3 py-1 rounded-full text-xs font-bold tracking-widest uppercase text-brand-olive shadow-sm">
          {product.category}
        </div>
        
        {isAdmin && onEdit && (
          <button 
            onClick={() => onEdit(product)}
            className="absolute top-4 left-4 bg-white/90 backdrop-blur-md p-2 rounded-full text-brand-olive shadow-sm hover:bg-brand-olive hover:text-white transition-all"
          >
            <Edit3 className="w-4 h-4" />
          </button>
        )}
      </div>
      
      <div className="p-6 space-y-3">
        <div className="flex justify-between items-start">
          <h3 className="text-2xl font-serif font-medium leading-tight">{product.name}</h3>
          <span className="text-xl font-serif text-brand-clay">${product.price.toFixed(2)}</span>
        </div>
        
        <p className="text-sm text-gray-500 leading-relaxed line-clamp-2 italic">
          "{product.description}"
        </p>
        
        <button 
          onClick={() => onAddToCart(product)}
          className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl border border-brand-olive/20 text-brand-olive font-semibold hover:bg-brand-olive hover:text-white transition-all duration-300 group/btn"
        >
          <ShoppingBag className="w-4 h-4 group-hover/btn:scale-110 transition-transform" />
          Add to Mood
        </button>
      </div>
    </motion.div>
  );
};

export default ProductCard;
