using ProductCatalog.API.Models;
using ProductCatalog.API.DTOs;

namespace ProductCatalog.API.Repositories;

public interface IProductRepository
{
    Task<IEnumerable<Product>> GetAllAsync();
    Task<Product?> GetByIdAsync(int id);
    Task<Product?> GetBySkuAsync(string sku);
    Task<int> CreateAsync(Product product);
    Task<bool> UpdateAsync(Product product);
    Task<bool> DeleteAsync(int id);
    Task<PagedResultDto<ProductDto>> GetPagedAsync(ProductFilterDto filter);
    Task<bool> ExistsAsync(int id);
    Task<bool> SkuExistsAsync(string sku, int? excludeId = null);
    Task<IEnumerable<Product>> GetByCategoryIdAsync(int categoryId);
    Task<int> GetCountAsync();
    Task<int> GetLowStockCountAsync(int threshold = 10);
    Task<IEnumerable<Product>> GetTopSellingAsync(int count = 10);
    Task<bool> BulkUpdateStockAsync(Dictionary<int, int> stockUpdates);
}

public interface ICategoryRepository
{
    Task<IEnumerable<Category>> GetAllAsync();
    Task<Category?> GetByIdAsync(int id);
    Task<int> CreateAsync(Category category);
    Task<bool> UpdateAsync(Category category);
    Task<bool> DeleteAsync(int id);
    Task<PagedResultDto<CategoryDto>> GetPagedAsync(CategoryFilterDto filter);
    Task<bool> ExistsAsync(int id);
    Task<IEnumerable<Category>> GetSubCategoriesAsync(int parentId);
    Task<bool> HasProductsAsync(int categoryId);
    Task<int> GetProductCountAsync(int categoryId);
}

public interface IUserRepository
{
    Task<User?> GetByIdAsync(int id);
    Task<User?> GetByUsernameAsync(string username);
    Task<User?> GetByEmailAsync(string email);
    Task<int> CreateAsync(User user);
    Task<bool> UpdateAsync(User user);
    Task<bool> UpdateLastLoginAsync(int userId);
    Task<bool> ExistsAsync(string username, string email);
}
