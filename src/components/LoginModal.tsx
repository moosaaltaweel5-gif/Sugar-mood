import React, { useState } from 'react';
import { X, Lock, Loader2 } from 'lucide-react';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLogin: () => void;
}

export default function LoginModal({ isOpen, onClose, onLogin }: LoginModalProps) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    // Simple hardcoded password for demonstration
    // In a real app, this would be a backend check
    setTimeout(() => {
      if (password === 'admin123') {
        onLogin();
        onClose();
        setPassword('');
      } else {
        setError('Incorrect password. Please try again.');
      }
      setIsLoading(false);
    }, 800);
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-md p-4">
      <div className="bg-white rounded-[2.5rem] w-full max-w-sm overflow-hidden shadow-2xl animate-in fade-in zoom-in duration-200">
        <div className="p-8 text-center space-y-6">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-brand-olive/10 text-brand-olive">
            <Lock className="w-8 h-8" />
          </div>
          
          <div>
            <h2 className="text-3xl font-serif">Owner Login</h2>
            <p className="text-gray-500 text-sm mt-2">Enter your password to manage Sugar Mood.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="relative">
              <input
                required
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-6 py-4 rounded-2xl bg-gray-50 border-none focus:ring-2 focus:ring-brand-olive outline-none transition-all text-center text-lg"
                placeholder="••••••••"
                autoFocus
              />
            </div>

            {error && (
              <p className="text-red-500 text-xs font-bold uppercase tracking-wider">{error}</p>
            )}

            <div className="flex gap-3">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-4 rounded-2xl font-bold text-gray-400 hover:bg-gray-50 transition-all"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isLoading}
                className="flex-[2] bg-brand-olive text-white py-4 rounded-2xl font-bold hover:shadow-lg hover:shadow-brand-olive/20 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Login'}
              </button>
            </div>
          </form>
          
          <p className="text-[10px] text-gray-300 uppercase tracking-widest">Default password: admin123</p>
        </div>
      </div>
    </div>
  );
}
