import React, { useState, useEffect } from 'react';
import { Plus, Cookie, Cake, LayoutGrid, Search, Instagram, Facebook, Twitter, ShoppingCart, Shield, ShieldOff, Trash2, ChevronRight, X, ClipboardList, Download } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Product, Category, CartItem } from './types';
import ProductCard from './components/ProductCard';
import AddProductModal from './components/AddProductModal';
import CheckoutModal from './components/CheckoutModal';
import LoginModal from './components/LoginModal';
import OrdersModal from './components/OrdersModal';

export default function App() {
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [activeCategory, setActiveCategory] = useState<Category>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [isOrdersOpen, setIsOrdersOpen] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const response = await fetch('/api/products');
      const data = await response.json();
      setProducts(data);
    } catch (error) {
      console.error("Failed to fetch products:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddProduct = async (newProduct: Product) => {
    try {
      await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newProduct),
      });
      fetchProducts();
    } catch (error) {
      console.error("Failed to add product:", error);
    }
  };

  const handleUpdateProduct = async (updatedProduct: Product) => {
    try {
      await fetch(`/api/products/${updatedProduct.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedProduct),
      });
      fetchProducts();
    } catch (error) {
      console.error("Failed to update product:", error);
    }
  };

  const handleDeleteProduct = async (id: string) => {
    try {
      await fetch(`/api/products/${id}`, {
        method: 'DELETE',
      });
      fetchProducts();
    } catch (error) {
      console.error("Failed to delete product:", error);
    }
  };

  const addToCart = (product: Product) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...prev, { ...product, quantity: 1 }];
    });
    setIsCartOpen(true);
  };

  const removeFromCart = (id: string) => {
    setCart(prev => prev.filter(item => item.id !== id));
  };

  const updateCartQuantity = (id: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.id === id) {
        const newQty = Math.max(1, item.quantity + delta);
        return { ...item, quantity: newQty };
      }
      return item;
    }));
  };

  const cartTotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const filteredProducts = products.filter(p => {
    const matchesCategory = activeCategory === 'all' || p.category === activeCategory;
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         p.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="min-h-screen flex flex-col">
      {/* Navigation */}
      <nav className="sticky top-0 z-40 bg-brand-cream/80 backdrop-blur-xl border-b border-black/5">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-8">
            <h1 className="text-3xl font-serif font-bold tracking-tight text-brand-olive">Sugar Mood</h1>
            <div className="hidden md:flex items-center gap-1 bg-black/5 p-1 rounded-full">
              <FilterButton 
                active={activeCategory === 'all'} 
                onClick={() => setActiveCategory('all')}
                icon={<LayoutGrid className="w-4 h-4" />}
                label="All"
              />
              <FilterButton 
                active={activeCategory === 'cake'} 
                onClick={() => setActiveCategory('cake')}
                icon={<Cake className="w-4 h-4" />}
                label="Cakes"
              />
              <FilterButton 
                active={activeCategory === 'cookie'} 
                onClick={() => setActiveCategory('cookie')}
                icon={<Cookie className="w-4 h-4" />}
                label="Cookies"
              />
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="relative hidden sm:block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input 
                type="text"
                placeholder="Search moods..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 pr-4 py-2 bg-black/5 rounded-full text-sm focus:ring-2 focus:ring-brand-olive outline-none transition-all w-48 lg:w-64"
              />
            </div>
            
            <button 
              onClick={() => isAdmin ? setIsAdmin(false) : setIsLoginOpen(true)}
              className={`flex items-center gap-2 px-4 py-2 rounded-full transition-all font-medium text-sm ${
                isAdmin 
                  ? 'bg-brand-olive text-white shadow-md' 
                  : 'bg-black/5 text-gray-600 hover:bg-black/10'
              }`}
            >
              {isAdmin ? <Shield className="w-4 h-4" /> : <ShieldOff className="w-4 h-4" />}
              <span>{isAdmin ? 'Owner Mode' : 'Owner Login'}</span>
            </button>

            <button 
              onClick={() => setIsCartOpen(true)}
              className="relative p-2.5 bg-black/5 text-gray-500 rounded-full hover:bg-black/10 transition-all"
            >
              <ShoppingCart className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-brand-clay text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center border-2 border-brand-cream">
                  {cartCount}
                </span>
              )}
            </button>

            {isAdmin && (
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => setIsOrdersOpen(true)}
                  className="p-2.5 bg-brand-olive/10 text-brand-olive rounded-full hover:bg-brand-olive/20 transition-all"
                  title="View Orders"
                >
                  <ClipboardList className="w-5 h-5" />
                </button>
                <button 
                  onClick={() => {
                    setEditingProduct(null);
                    setIsModalOpen(true);
                  }}
                  className="flex items-center gap-2 bg-brand-clay text-white px-5 py-2.5 rounded-full font-semibold hover:shadow-lg hover:shadow-brand-clay/20 transition-all active:scale-95"
                >
                  <Plus className="w-4 h-4" />
                  <span className="hidden sm:inline">Insert New Sweet</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </nav>

      {/* Admin Quick Note */}
      <AnimatePresence>
        {isAdmin && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="bg-brand-olive text-white/90 text-[10px] font-bold uppercase tracking-[0.2em] py-2 text-center overflow-hidden"
          >
            <div className="flex items-center justify-center gap-4">
              <span>Owner Mode Active</span>
              <span className="opacity-40">|</span>
              <div className="flex items-center gap-1">
                <Download className="w-3 h-3" />
                <span>To download app: Use Settings &gt; Export menu</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <header className="relative py-20 overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="max-w-2xl"
          >
            <span className="text-brand-clay font-bold tracking-[0.2em] uppercase text-xs mb-4 block">Artisanal Bakery</span>
            <h2 className="text-6xl md:text-8xl font-serif font-light leading-[0.9] mb-8">
              Baking <span className="italic">emotions</span> into every bite.
            </h2>
            <p className="text-lg text-gray-600 font-light leading-relaxed mb-10 max-w-lg">
              Sugar Mood is a curated collection of sweets designed to match your moments. From celebratory cakes to comforting cookies.
            </p>
          </motion.div>
        </div>
        
        {/* Background Decorative Element */}
        <div className="absolute top-0 right-0 w-1/2 h-full opacity-10 pointer-events-none">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-brand-clay rounded-full blur-[120px]" />
        </div>
      </header>

      {/* Product Grid */}
      <main className="flex-grow max-w-7xl mx-auto px-6 pb-24 w-full">
        <div className="flex items-center justify-between mb-12">
          <h3 className="text-3xl font-serif">Our Collection</h3>
          <p className="text-sm text-gray-400 font-medium">{filteredProducts.length} items found</p>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-32">
            <div className="w-12 h-12 border-4 border-brand-olive/20 border-t-brand-olive rounded-full animate-spin" />
          </div>
        ) : filteredProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            <AnimatePresence mode="popLayout">
              {filteredProducts.map((product) => (
                <ProductCard 
                  key={product.id} 
                  product={product} 
                  onAddToCart={addToCart}
                  isAdmin={isAdmin}
                  onEdit={(p) => {
                    setEditingProduct(p);
                    setIsModalOpen(true);
                  }}
                />
              ))}
            </AnimatePresence>
          </div>
        ) : (
          <div className="py-32 text-center">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-black/5 mb-6">
              <Search className="w-8 h-8 text-gray-300" />
            </div>
            <h4 className="text-2xl font-serif mb-2">No sweets found</h4>
            <p className="text-gray-500">Try adjusting your search or category filter.</p>
          </div>
        )}
      </main>

      {/* Cart Sidebar */}
      <AnimatePresence>
        {isCartOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsCartOpen(false)}
              className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50"
            />
            <motion.div 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed right-0 top-0 bottom-0 w-full max-w-md bg-white z-50 shadow-2xl flex flex-col"
            >
              <div className="p-8 border-b border-gray-100 flex justify-between items-center">
                <h2 className="text-3xl font-serif">Your Mood</h2>
                <button onClick={() => setIsCartOpen(false)} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="flex-grow overflow-y-auto p-8 space-y-6">
                {cart.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center space-y-4">
                    <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center text-gray-300">
                      <ShoppingCart className="w-10 h-10" />
                    </div>
                    <p className="text-gray-500">Your cart is empty.</p>
                  </div>
                ) : (
                  cart.map((item) => (
                    <div key={item.id} className="flex gap-4">
                      <div className="w-20 h-20 rounded-2xl overflow-hidden flex-shrink-0">
                        <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
                      </div>
                      <div className="flex-grow">
                        <h4 className="font-serif text-lg">{item.name}</h4>
                        <p className="text-brand-clay font-medium">${item.price.toFixed(2)}</p>
                        <div className="flex items-center gap-3 mt-2">
                          <button 
                            onClick={() => updateCartQuantity(item.id, -1)}
                            className="w-8 h-8 rounded-full border border-gray-200 flex items-center justify-center hover:bg-gray-50"
                          >
                            -
                          </button>
                          <span className="text-sm font-bold">{item.quantity}</span>
                          <button 
                            onClick={() => updateCartQuantity(item.id, 1)}
                            className="w-8 h-8 rounded-full border border-gray-200 flex items-center justify-center hover:bg-gray-50"
                          >
                            +
                          </button>
                        </div>
                      </div>
                      <button 
                        onClick={() => removeFromCart(item.id)}
                        className="text-gray-300 hover:text-red-500 transition-colors"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  ))
                )}
              </div>

              {cart.length > 0 && (
                <div className="p-8 bg-brand-cream border-t border-black/5 space-y-6">
                  <div className="flex justify-between items-end">
                    <span className="text-gray-500 uppercase tracking-widest text-xs font-bold">Total</span>
                    <span className="text-3xl font-serif font-bold text-brand-olive">${cartTotal.toFixed(2)}</span>
                  </div>
                  <button 
                    onClick={() => {
                      setIsCartOpen(false);
                      setIsCheckoutOpen(true);
                    }}
                    className="w-full bg-brand-olive text-white py-5 rounded-3xl font-bold text-lg hover:shadow-xl hover:shadow-brand-olive/20 transition-all flex items-center justify-center gap-3"
                  >
                    Checkout
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Footer */}
      <footer className="bg-white border-t border-black/5 py-16">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-12">
          <div className="col-span-1 md:col-span-2">
            <h2 className="text-2xl font-serif font-bold text-brand-olive mb-6">Sugar Mood</h2>
            <p className="text-gray-500 max-w-sm mb-8">
              Crafting artisanal sweets with love and the finest ingredients since 2024. 
              Every bite is a story waiting to be told.
            </p>
            <div className="flex gap-4">
              <SocialIcon icon={<Instagram />} />
              <SocialIcon icon={<Facebook />} />
              <SocialIcon icon={<Twitter />} />
            </div>
          </div>
          <div>
            <h4 className="font-bold text-xs uppercase tracking-widest mb-6">Shop</h4>
            <ul className="space-y-4 text-sm text-gray-500">
              <li><a href="#" className="hover:text-brand-olive transition-colors">All Sweets</a></li>
              <li><a href="#" className="hover:text-brand-olive transition-colors">Cakes</a></li>
              <li><a href="#" className="hover:text-brand-olive transition-colors">Cookies</a></li>
              <li><a href="#" className="hover:text-brand-olive transition-colors">Gift Cards</a></li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold text-xs uppercase tracking-widest mb-6">Support</h4>
            <ul className="space-y-4 text-sm text-gray-500">
              <li><a href="#" className="hover:text-brand-olive transition-colors">Shipping Info</a></li>
              <li><a href="#" className="hover:text-brand-olive transition-colors">Refund Policy</a></li>
              <li><a href="#" className="hover:text-brand-olive transition-colors">Contact Us</a></li>
              <li><a href="#" className="hover:text-brand-olive transition-colors">FAQ</a></li>
            </ul>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-6 mt-16 pt-8 border-t border-black/5 text-center text-xs text-gray-400">
          © 2024 Sugar Mood. All rights reserved.
        </div>
      </footer>

      <AddProductModal 
        isOpen={isModalOpen} 
        onClose={() => {
          setIsModalOpen(false);
          setEditingProduct(null);
        }} 
        onAdd={handleAddProduct}
        onUpdate={handleUpdateProduct}
        onDelete={handleDeleteProduct}
        editingProduct={editingProduct}
      />

      <CheckoutModal 
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        cart={cart}
        total={cartTotal}
        onSuccess={() => setCart([])}
      />

      <LoginModal 
        isOpen={isLoginOpen}
        onClose={() => setIsLoginOpen(false)}
        onLogin={() => setIsAdmin(true)}
      />

      <OrdersModal 
        isOpen={isOrdersOpen}
        onClose={() => setIsOrdersOpen(false)}
      />
    </div>
  );
}

function FilterButton({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: React.ReactNode, label: string }) {
  return (
    <button 
      onClick={onClick}
      className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all ${
        active 
          ? 'bg-white text-brand-olive shadow-sm' 
          : 'text-gray-500 hover:text-brand-olive hover:bg-white/50'
      }`}
    >
      {icon}
      {label}
    </button>
  );
}

function SocialIcon({ icon }: { icon: React.ReactNode }) {
  return (
    <a href="#" className="w-10 h-10 rounded-full border border-black/5 flex items-center justify-center text-gray-400 hover:text-brand-olive hover:border-brand-olive transition-all">
      {React.cloneElement(icon as React.ReactElement, { size: 18 })}
    </a>
  );
}
