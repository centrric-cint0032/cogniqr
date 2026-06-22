// Local types for backend (no shared package dependency)
export interface User {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'user';
  restaurantId?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Restaurant {
  id: string;
  name: string;
  description?: string;
  logo?: string;
  address?: string;
  phone?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Table {
  id: string;
  number: string;
  capacity: number;
  restaurantId: string;
  qrCode?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface Product {
  id: string;
  name: string;
  description?: string;
  price: number;
  image?: string;
  category: string;
  isRecommended: boolean;
  isBestSeller: boolean;
  isAvailable: boolean;
  restaurantId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface OrderItem {
  productId: string;
  product?: Product;
  quantity: number;
  price: number;
}

export interface Order {
  id: string;
  tableId: string;
  table?: Table;
  items: OrderItem[];
  totalAmount: number;
  status: 'pending' | 'confirmed' | 'preparing' | 'ready' | 'completed' | 'cancelled';
  customerName?: string;
  customerPhone?: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  role?: 'admin' | 'user';
}

export interface CreateProductRequest {
  name: string;
  description?: string;
  price: number;
  category: string;
  isRecommended?: boolean;
  isBestSeller?: boolean;
  isAvailable?: boolean;
}

export interface CreateTableRequest {
  number: string;
  capacity: number;
  restaurantId?: string;
}

export interface CreateOrderRequest {
  tableId: string;
  items: {
    productId: string;
    quantity: number;
  }[];
  customerName?: string;
  customerPhone?: string;
  notes?: string;
}

export interface QRCodeData {
  tableId: string;
  restaurantId: string;
  timestamp: number;
}


