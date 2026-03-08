export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: 'cake' | 'cookie';
  imageUrl: string;
}

export type Category = 'all' | 'cake' | 'cookie';

export interface CartItem extends Product {
  quantity: number;
}

export interface Order {
  id: string;
  customer_name: string;
  total: number;
  payment_method: 'visa' | 'cash';
  items: CartItem[];
  created_at?: string;
}
