import api from './api';
import { 
  Product, 
  ProductFilterDto, 
  CreateProductDto, 
  UpdateProductDto, 
  PagedResult, 
  ApiResponse 
} from '../types';

export const productService = {
  async getAll(): Promise<Product[]> {
    const response = await api.get<ApiResponse<Product[]>>('/products');
    if (response.data.success && response.data.data) {
      return response.data.data;
    }
    throw new Error(response.data.message || 'Failed to fetch products');
  },

  async getPaged(filter: ProductFilterDto): Promise<PagedResult<Product>> {
    const params = new URLSearchParams();
    Object.entries(filter).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, value.toString());
      }
    });

    const response = await api.get<ApiResponse<PagedResult<Product>>>(`/products/paged?${params}`);
    if (response.data.success && response.data.data) {
      return response.data.data;
    }
    throw new Error(response.data.message || 'Failed to fetch products');
  },

  async getById(id: number): Promise<Product> {
    const response = await api.get<ApiResponse<Product>>(`/products/${id}`);
    if (response.data.success && response.data.data) {
      return response.data.data;
    }
    throw new Error(response.data.message || 'Product not found');
  },

  async getByCategory(categoryId: number): Promise<Product[]> {
    const response = await api.get<ApiResponse<Product[]>>(`/products/category/${categoryId}`);
    if (response.data.success && response.data.data) {
      return response.data.data;
    }
    throw new Error(response.data.message || 'Failed to fetch products by category');
  },

  async create(productData: CreateProductDto): Promise<Product> {
    const response = await api.post<ApiResponse<Product>>('/products', productData);
    if (response.data.success && response.data.data) {
      return response.data.data;
    }
    throw new Error(response.data.message || 'Failed to create product');
  },

  async update(id: number, productData: UpdateProductDto): Promise<Product> {
    const response = await api.put<ApiResponse<Product>>(`/products/${id}`, productData);
    if (response.data.success && response.data.data) {
      return response.data.data;
    }
    throw new Error(response.data.message || 'Failed to update product');
  },

  async delete(id: number): Promise<boolean> {
    const response = await api.delete<ApiResponse<boolean>>(`/products/${id}`);
    if (response.data.success) {
      return true;
    }
    throw new Error(response.data.message || 'Failed to delete product');
  }
};
