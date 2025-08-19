export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  stock: number;
  categoryId: number;
  categoryName: string;
  sku: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  id: number;
  name: string;
  description: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface User {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
  isActive: boolean;
  createdAt: string;
}

export interface AuthResponse {
  user: User;
  token: string;
  expiresAt: string;
}

export interface LoginDto {
  username: string;
  password: string;
}

export interface RegisterDto {
  username: string;
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  role?: string;
}

export interface CreateProductDto {
  name: string;
  description: string;
  price: number;
  stock: number;
  categoryId: number;
  sku: string;
}

export interface UpdateProductDto {
  name: string;
  description: string;
  price: number;
  stock: number;
  categoryId: number;
  sku: string;
  isActive: boolean;
}

export interface CreateCategoryDto {
  name: string;
  description: string;
}

export interface UpdateCategoryDto {
  name: string;
  description: string;
  isActive: boolean;
}

export interface ProductFilterDto {
  page?: number;
  pageSize?: number;
  name?: string;
  categoryId?: number;
  minPrice?: number;
  maxPrice?: number;
  inStock?: boolean;
}

export interface CategoryFilterDto {
  page?: number;
  pageSize?: number;
  name?: string;
}

export interface PagedResult<T> {
  items: T[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message: string;
  errors?: string[];
}

export interface ProductStatistics {
  totalProducts: number;
  totalCategories: number;
  averagePrice: number;
  totalStock: number;
  lowStockProducts: number;
}

export interface CategoryReport {
  categoryId: number;
  categoryName: string;
  productCount: number;
  averagePrice: number;
  totalStock: number;
}

export interface ProductPerformance {
  productId: number;
  productName: string;
  category: string;
  price: number;
  stock: number;
  performanceScore: number;
}

export interface StockReport {
  productId: number;
  productName: string;
  sku: string;
  currentStock: number;
  category: string;
  lastUpdated: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface Cart {
  items: CartItem[];
  total: number;
  itemCount: number;
}
