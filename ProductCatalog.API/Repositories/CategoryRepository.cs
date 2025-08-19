using Dapper;
using ProductCatalog.API.Data;
using ProductCatalog.API.Models;
using ProductCatalog.API.DTOs;

namespace ProductCatalog.API.Repositories;

public class CategoryRepository : ICategoryRepository
{
    private readonly IUnitOfWork _unitOfWork;

    public CategoryRepository(IUnitOfWork unitOfWork)
    {
        _unitOfWork = unitOfWork;
    }

    public async Task<IEnumerable<Category>> GetAllAsync()
    {
        const string sql = @"
            SELECT c.*, pc.Name as ParentCategoryName
            FROM Categories c
            LEFT JOIN Categories pc ON c.ParentCategoryId = pc.Id
            WHERE c.IsActive = 1
            ORDER BY c.Name";

        var categories = await _unitOfWork.Connection.QueryAsync<Category, string, Category>(
            sql,
            (category, parentName) =>
            {
                if (!string.IsNullOrEmpty(parentName))
                {
                    category.ParentCategory = new Category { Name = parentName };
                }
                return category;
            },
            splitOn: "ParentCategoryName",
            transaction: _unitOfWork.Transaction
        );

        return categories;
    }

    public async Task<Category?> GetByIdAsync(int id)
    {
        const string sql = @"
            SELECT c.*, pc.Name as ParentCategoryName, pc.Id as ParentId
            FROM Categories c
            LEFT JOIN Categories pc ON c.ParentCategoryId = pc.Id
            WHERE c.Id = @Id";

        var result = await _unitOfWork.Connection.QueryAsync<Category, Category, Category>(
            sql,
            (category, parent) =>
            {
                category.ParentCategory = parent;
                return category;
            },
            new { Id = id },
            splitOn: "ParentCategoryName",
            transaction: _unitOfWork.Transaction
        );

        return result.FirstOrDefault();
    }

    public async Task<int> CreateAsync(Category category)
    {
        const string sql = @"
            INSERT INTO Categories (Name, Description, IsActive, CreatedAt, UpdatedAt, ParentCategoryId, ImageUrl)
            VALUES (@Name, @Description, @IsActive, @CreatedAt, @UpdatedAt, @ParentCategoryId, @ImageUrl);
            SELECT last_insert_rowid();";

        category.CreatedAt = DateTime.UtcNow;
        category.UpdatedAt = DateTime.UtcNow;

        var id = await _unitOfWork.Connection.QuerySingleAsync<int>(sql, category, _unitOfWork.Transaction);
        
        return id;
    }

    public async Task<bool> UpdateAsync(Category category)
    {
        const string sql = @"
            UPDATE Categories 
            SET Name = @Name, Description = @Description, IsActive = @IsActive, 
                UpdatedAt = @UpdatedAt, ParentCategoryId = @ParentCategoryId, ImageUrl = @ImageUrl
            WHERE Id = @Id";

        category.UpdatedAt = DateTime.UtcNow;

        var rowsAffected = await _unitOfWork.Connection.ExecuteAsync(sql, category, _unitOfWork.Transaction);
        
        return rowsAffected > 0;
    }

    public async Task<bool> DeleteAsync(int id)
    {
        const string sql = @"
            UPDATE Categories 
            SET IsActive = 0, UpdatedAt = @UpdatedAt
            WHERE Id = @Id";

        var rowsAffected = await _unitOfWork.Connection.ExecuteAsync(
            sql, 
            new { Id = id, UpdatedAt = DateTime.UtcNow }, 
            _unitOfWork.Transaction
        );

        return rowsAffected > 0;
    }

    public async Task<PagedResultDto<CategoryDto>> GetPagedAsync(CategoryFilterDto filter)
    {
        var whereConditions = new List<string> { "c.IsActive = 1" };
        var parameters = new DynamicParameters();

        if (!string.IsNullOrEmpty(filter.Name))
        {
            whereConditions.Add("c.Name LIKE @Name");
            parameters.Add("Name", $"%{filter.Name}%");
        }

        if (filter.ParentCategoryId.HasValue)
        {
            whereConditions.Add("c.ParentCategoryId = @ParentCategoryId");
            parameters.Add("ParentCategoryId", filter.ParentCategoryId.Value);
        }

        var whereClause = string.Join(" AND ", whereConditions);

        
        var countSql = $@"
            SELECT COUNT(*)
            FROM Categories c
            WHERE {whereClause}";

        var totalCount = await _unitOfWork.Connection.QuerySingleAsync<int>(countSql, parameters, _unitOfWork.Transaction);

        
        var offset = (filter.Page - 1) * filter.PageSize;
        parameters.Add("Offset", offset);
        parameters.Add("PageSize", filter.PageSize);

        var dataSql = $@"
            SELECT c.Id, c.Name, c.Description, c.IsActive, c.CreatedAt, c.UpdatedAt,
                   c.ParentCategoryId, pc.Name as ParentCategoryName, c.ImageUrl,
                   COALESCE(p.ProductCount, 0) as ProductCount
            FROM Categories c
            LEFT JOIN Categories pc ON c.ParentCategoryId = pc.Id
            LEFT JOIN (
                SELECT CategoryId, COUNT(*) as ProductCount 
                FROM Products 
                WHERE IsActive = 1 
                GROUP BY CategoryId
            ) p ON c.Id = p.CategoryId
            WHERE {whereClause}
            ORDER BY c.Name
            LIMIT @PageSize OFFSET @Offset";

        var categories = await _unitOfWork.Connection.QueryAsync<CategoryDto>(dataSql, parameters, _unitOfWork.Transaction);

        return new PagedResultDto<CategoryDto>
        {
            Items = categories.ToList(),
            TotalCount = totalCount,
            Page = filter.Page,
            PageSize = filter.PageSize
        };
    }

    public async Task<bool> ExistsAsync(int id)
    {
        const string sql = "SELECT COUNT(1) FROM Categories WHERE Id = @Id";
        var count = await _unitOfWork.Connection.QuerySingleAsync<int>(sql, new { Id = id }, _unitOfWork.Transaction);
        return count > 0;
    }

    public async Task<IEnumerable<Category>> GetSubCategoriesAsync(int parentId)
    {
        const string sql = @"
            SELECT * FROM Categories 
            WHERE ParentCategoryId = @ParentId AND IsActive = 1
            ORDER BY Name";

        return await _unitOfWork.Connection.QueryAsync<Category>(sql, new { ParentId = parentId }, _unitOfWork.Transaction);
    }

    public async Task<bool> HasProductsAsync(int categoryId)
    {
        const string sql = "SELECT COUNT(1) FROM Products WHERE CategoryId = @CategoryId AND IsActive = 1";
        var count = await _unitOfWork.Connection.QuerySingleAsync<int>(sql, new { CategoryId = categoryId }, _unitOfWork.Transaction);
        return count > 0;
    }

    public async Task<int> GetProductCountAsync(int categoryId)
    {
        const string sql = "SELECT COUNT(*) FROM Products WHERE CategoryId = @CategoryId AND IsActive = 1";
        return await _unitOfWork.Connection.QuerySingleAsync<int>(sql, new { CategoryId = categoryId }, _unitOfWork.Transaction);
    }
}
