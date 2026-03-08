import React, { useState, useEffect } from 'react';
import { X, Package, Calendar, User, DollarSign, CreditCard, Banknote, Loader2 } from 'lucide-react';
import { Order } from '../types';

interface OrdersModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function OrdersModal({ isOpen, onClose }: OrdersModalProps) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (isOpen) {
      fetchOrders();
    }
  }, [isOpen]);

  const fetchOrders = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/orders');
      const data = await response.json();
      setOrders(data.map((o: any) => ({
        ...o,
        items: JSON.parse(o.items)
      })));
    } catch (error) {
      console.error("Failed to fetch orders:", error);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="bg-white rounded-[2.5rem] w-full max-w-2xl h-[80vh] overflow-hidden shadow-2xl animate-in fade-in zoom-in duration-200 flex flex-col">
        <div className="p-8 border-b border-gray-100 flex justify-between items-center bg-brand-cream/30">
          <div>
            <h2 className="text-3xl font-serif">Customer Orders</h2>
            <p className="text-gray-500 text-sm mt-1">Manage and track your bakery's sales.</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="flex-grow overflow-y-auto p-8 space-y-6">
          {isLoading ? (
            <div className="h-full flex items-center justify-center">
              <Loader2 className="w-10 h-10 animate-spin text-brand-olive" />
            </div>
          ) : orders.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-4">
              <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center text-gray-300">
                <Package className="w-10 h-10" />
              </div>
              <p className="text-gray-500">No orders yet. Your sweets are waiting for their first mood!</p>
            </div>
          ) : (
            orders.map((order) => (
              <div key={order.id} className="bg-gray-50 rounded-3xl p-6 border border-gray-100 hover:border-brand-olive/20 transition-all">
                <div className="flex flex-wrap justify-between items-start gap-4 mb-6">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-brand-olive font-bold text-sm uppercase tracking-widest">
                      <User className="w-4 h-4" />
                      {order.customer_name}
                    </div>
                    <div className="flex items-center gap-2 text-gray-400 text-xs">
                      <Calendar className="w-3 h-3" />
                      {new Date(order.created_at!).toLocaleString()}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest ${
                      order.payment_method === 'visa' ? 'bg-blue-100 text-blue-600' : 'bg-green-100 text-green-600'
                    }`}>
                      {order.payment_method === 'visa' ? <CreditCard className="w-3 h-3" /> : <Banknote className="w-3 h-3" />}
                      {order.payment_method}
                    </div>
                    <div className="text-2xl font-serif font-bold text-brand-olive">
                      ${order.total.toFixed(2)}
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  {order.items.map((item, idx) => (
                    <div key={idx} className="flex items-center justify-between text-sm bg-white p-3 rounded-xl border border-gray-100">
                      <div className="flex items-center gap-3">
                        <span className="w-6 h-6 bg-brand-cream rounded-full flex items-center justify-center text-[10px] font-bold text-brand-clay">
                          {item.quantity}x
                        </span>
                        <span className="font-medium">{item.name}</span>
                      </div>
                      <span className="text-gray-400">${(item.price * item.quantity).toFixed(2)}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
