import api from './api';
import { 
  Category, 
  CategoryFilterDto, 
  CreateCategoryDto, 
  UpdateCategoryDto, 
  PagedResult, 
  ApiResponse 
} from '../types';

export const categoryService = {
  async getAll(): Promise<Category[]> {
    const response = await api.get<ApiResponse<Category[]>>('/categories');
    if (response.data.success && response.data.data) {
      return response.data.data;
    }
    throw new Error(response.data.message || 'Failed to fetch categories');
  },

  async getPaged(filter: CategoryFilterDto): Promise<PagedResult<Category>> {
    const params = new URLSearchParams();
    Object.entries(filter).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, value.toString());
      }
    });

    const response = await api.get<ApiResponse<PagedResult<Category>>>(`/categories/paged?${params}`);
    if (response.data.success && response.data.data) {
      return response.data.data;
    }
    throw new Error(response.data.message || 'Failed to fetch categories');
  },

  async getById(id: number): Promise<Category> {
    const response = await api.get<ApiResponse<Category>>(`/categories/${id}`);
    if (response.data.success && response.data.data) {
      return response.data.data;
    }
    throw new Error(response.data.message || 'Category not found');
  },

  async create(categoryData: CreateCategoryDto): Promise<Category> {
    const response = await api.post<ApiResponse<Category>>('/categories', categoryData);
    if (response.data.success && response.data.data) {
      return response.data.data;
    }
    throw new Error(response.data.message || 'Failed to create category');
  },

  async update(id: number, categoryData: UpdateCategoryDto): Promise<Category> {
    const response = await api.put<ApiResponse<Category>>(`/categories/${id}`, categoryData);
    if (response.data.success && response.data.data) {
      return response.data.data;
    }
    throw new Error(response.data.message || 'Failed to update category');
  },

  async delete(id: number): Promise<boolean> {
    const response = await api.delete<ApiResponse<boolean>>(`/categories/${id}`);
    if (response.data.success) {
      return true;
    }
    throw new Error(response.data.message || 'Failed to delete category');
  }
};
