export interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'user';
  restaurantId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Table {
  _id: string;
  number: string;
  capacity: number;
  qrCode?: string;
  isActive: boolean;
  restaurantId: string;
  createdAt: string;
  updatedAt: string;
}

export interface Product {
  _id: string;
  name: string;
  description?: string;
  price: number;
  image?: string;
  category: string;
  isRecommended: boolean;
  isBestSeller: boolean;
  isAvailable: boolean;
  restaurantId: string;
  createdAt: string;
  updatedAt: string;
}

export interface OrderItem {
  productId: string;
  product?: Product;
  quantity: number;
  price: number;
}

export interface Order {
  _id: string;
  tableId: any; // Can be a string ID or a populated Table object
  tableNumber?: string;
  table?: Table;
  items: OrderItem[];
  totalAmount: number;
  status: 'pending' | 'confirmed' | 'preparing' | 'ready' | 'completed' | 'cancelled';
  customerName?: string;
  customerPhone?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface DashboardStats {
  totalTables: number;
  activeOrders: number;
  menuItems: number;
  totalRevenue: string;
}

export interface DashboardData {
  stats: DashboardStats;
  recentOrders: Order[];
  tables: Table[];
  orders: Order[];
  products: Product[];
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface CreateTableRequest {
  number: string;
  capacity: number;
  isActive?: boolean;
  restaurantId?: string;
}

export interface CreateProductRequest {
  name: string;
  description?: string;
  price: number;
  category: string;
  isRecommended?: boolean;
  isBestSeller?: boolean;
  isAvailable?: boolean;
  image?: string;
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

