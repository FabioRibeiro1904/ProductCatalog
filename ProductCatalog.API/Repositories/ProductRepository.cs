using Dapper;
using ProductCatalog.API.Data;
using ProductCatalog.API.Models;
using ProductCatalog.API.DTOs;
using System.Text;

namespace ProductCatalog.API.Repositories;

public class ProductRepository : IProductRepository
{
    private readonly IUnitOfWork _unitOfWork;

    public ProductRepository(IUnitOfWork unitOfWork)
    {
        _unitOfWork = unitOfWork;
    }

    public async Task<IEnumerable<Product>> GetAllAsync()
    {
        const string sql = @"
            SELECT p.*, c.Name as CategoryName
            FROM Products p
            INNER JOIN Categories c ON p.CategoryId = c.Id
            WHERE p.IsActive = 1
            ORDER BY p.Name";

        var products = await _unitOfWork.Connection.QueryAsync<Product, string, Product>(
            sql,
            (product, categoryName) =>
            {
                product.Category = new Category { Name = categoryName };
                return product;
            },
            splitOn: "CategoryName",
            transaction: _unitOfWork.Transaction
        );

        return products;
    }

    public async Task<Product?> GetByIdAsync(int id)
    {
        const string sql = @"
            SELECT p.*, c.Name as CategoryName, c.Id as CategoryId
            FROM Products p
            INNER JOIN Categories c ON p.CategoryId = c.Id
            WHERE p.Id = @Id";

        var result = await _unitOfWork.Connection.QueryAsync<Product, Category, Product>(
            sql,
            (product, category) =>
            {
                product.Category = category;
                return product;
            },
            new { Id = id },
            splitOn: "CategoryName",
            transaction: _unitOfWork.Transaction
        );

        return result.FirstOrDefault();
    }

    public async Task<Product?> GetBySkuAsync(string sku)
    {
        const string sql = @"
            SELECT p.*, c.Name as CategoryName, c.Id as CategoryId
            FROM Products p
            INNER JOIN Categories c ON p.CategoryId = c.Id
            WHERE p.SKU = @Sku";

        var result = await _unitOfWork.Connection.QueryAsync<Product, Category, Product>(
            sql,
            (product, category) =>
            {
                product.Category = category;
                return product;
            },
            new { Sku = sku },
            splitOn: "CategoryName",
            transaction: _unitOfWork.Transaction
        );

        return result.FirstOrDefault();
    }

    public async Task<int> CreateAsync(Product product)
    {
        const string sql = @"
            INSERT INTO Products (Name, Description, Price, SKU, StockQuantity, CategoryId, IsActive, CreatedAt, UpdatedAt, Brand, ImageUrl, Weight, Dimensions)
            VALUES (@Name, @Description, @Price, @SKU, @StockQuantity, @CategoryId, @IsActive, @CreatedAt, @UpdatedAt, @Brand, @ImageUrl, @Weight, @Dimensions);
            SELECT last_insert_rowid();";

        product.CreatedAt = DateTime.UtcNow;
        product.UpdatedAt = DateTime.UtcNow;

        var id = await _unitOfWork.Connection.QuerySingleAsync<int>(sql, product, _unitOfWork.Transaction);
        
        return id;
    }

    public async Task<bool> UpdateAsync(Product product)
    {
        const string sql = @"
            UPDATE Products 
            SET Name = @Name, Description = @Description, Price = @Price, StockQuantity = @StockQuantity,
                CategoryId = @CategoryId, IsActive = @IsActive, UpdatedAt = @UpdatedAt,
                ImageUrl = @ImageUrl, Weight = @Weight, Dimensions = @Dimensions, Brand = @Brand
            WHERE Id = @Id";

        product.UpdatedAt = DateTime.UtcNow;

        var rowsAffected = await _unitOfWork.Connection.ExecuteAsync(sql, product, _unitOfWork.Transaction);
        
        return rowsAffected > 0;
    }

    public async Task<bool> DeleteAsync(int id)
    {
        const string sql = @"
            UPDATE Products 
            SET IsActive = 0, UpdatedAt = @UpdatedAt
            WHERE Id = @Id";

        var rowsAffected = await _unitOfWork.Connection.ExecuteAsync(
            sql, 
            new { Id = id, UpdatedAt = DateTime.UtcNow }, 
            _unitOfWork.Transaction
        );

        return rowsAffected > 0;
    }

    public async Task<PagedResultDto<ProductDto>> GetPagedAsync(ProductFilterDto filter)
    {
        var whereConditions = new List<string> { "p.IsActive = 1" };
        var parameters = new DynamicParameters();

        
        if (!string.IsNullOrEmpty(filter.Name))
        {
            whereConditions.Add("p.Name LIKE @Name");
            parameters.Add("Name", $"%{filter.Name}%");
        }

        if (filter.CategoryId.HasValue)
        {
            whereConditions.Add("p.CategoryId = @CategoryId");
            parameters.Add("CategoryId", filter.CategoryId.Value);
        }

        if (filter.MinPrice.HasValue)
        {
            whereConditions.Add("p.Price >= @MinPrice");
            parameters.Add("MinPrice", filter.MinPrice.Value);
        }

        if (filter.MaxPrice.HasValue)
        {
            whereConditions.Add("p.Price <= @MaxPrice");
            parameters.Add("MaxPrice", filter.MaxPrice.Value);
        }

        if (!string.IsNullOrEmpty(filter.Brand))
        {
            whereConditions.Add("p.Brand LIKE @Brand");
            parameters.Add("Brand", $"%{filter.Brand}%");
        }

        if (filter.InStock == true)
        {
            whereConditions.Add("p.StockQuantity > 0");
        }

        var whereClause = string.Join(" AND ", whereConditions);

        
        var countSql = $@"
            SELECT COUNT(*)
            FROM Products p
            INNER JOIN Categories c ON p.CategoryId = c.Id
            WHERE {whereClause}";

        var totalCount = await _unitOfWork.Connection.QuerySingleAsync<int>(countSql, parameters, _unitOfWork.Transaction);

        
        var orderBy = GetOrderByClause(filter.SortBy, filter.SortDirection);
        var offset = (filter.Page - 1) * filter.PageSize;

        parameters.Add("Offset", offset);
        parameters.Add("PageSize", filter.PageSize);

        var dataSql = $@"
            SELECT p.Id, p.Name, p.Description, p.Price, p.StockQuantity, p.SKU, 
                   p.CategoryId, c.Name as CategoryName, p.IsActive, p.CreatedAt, p.UpdatedAt,
                   p.ImageUrl, p.Weight, p.Dimensions, p.Brand
            FROM Products p
            INNER JOIN Categories c ON p.CategoryId = c.Id
            WHERE {whereClause}
            {orderBy}
            LIMIT @PageSize OFFSET @Offset";

        var products = await _unitOfWork.Connection.QueryAsync<ProductDto>(dataSql, parameters, _unitOfWork.Transaction);

        return new PagedResultDto<ProductDto>
        {
            Items = products.ToList(),
            TotalCount = totalCount,
            Page = filter.Page,
            PageSize = filter.PageSize
        };
    }

    public async Task<bool> ExistsAsync(int id)
    {
        const string sql = "SELECT COUNT(1) FROM Products WHERE Id = @Id";
        var count = await _unitOfWork.Connection.QuerySingleAsync<int>(sql, new { Id = id }, _unitOfWork.Transaction);
        return count > 0;
    }

    public async Task<bool> SkuExistsAsync(string sku, int? excludeId = null)
    {
        var sql = "SELECT COUNT(1) FROM Products WHERE SKU = @Sku";
        var parameters = new DynamicParameters();
        parameters.Add("Sku", sku);

        if (excludeId.HasValue)
        {
            sql += " AND Id != @ExcludeId";
            parameters.Add("ExcludeId", excludeId.Value);
        }

        var count = await _unitOfWork.Connection.QuerySingleAsync<int>(sql, parameters, _unitOfWork.Transaction);
        return count > 0;
    }

    public async Task<IEnumerable<Product>> GetByCategoryIdAsync(int categoryId)
    {
        const string sql = @"
            SELECT * FROM Products 
            WHERE CategoryId = @CategoryId AND IsActive = 1
            ORDER BY Name";

        return await _unitOfWork.Connection.QueryAsync<Product>(sql, new { CategoryId = categoryId }, _unitOfWork.Transaction);
    }

    public async Task<int> GetCountAsync()
    {
        const string sql = "SELECT COUNT(*) FROM Products WHERE IsActive = 1";
        return await _unitOfWork.Connection.QuerySingleAsync<int>(sql, transaction: _unitOfWork.Transaction);
    }

    public async Task<int> GetLowStockCountAsync(int threshold = 10)
    {
        const string sql = "SELECT COUNT(*) FROM Products WHERE StockQuantity <= @Threshold AND IsActive = 1";
        return await _unitOfWork.Connection.QuerySingleAsync<int>(sql, new { Threshold = threshold }, _unitOfWork.Transaction);
    }

    public async Task<IEnumerable<Product>> GetTopSellingAsync(int count = 10)
    {
        
        const string sql = @"
            SELECT TOP(@Count) p.*, c.Name as CategoryName
            FROM Products p
            INNER JOIN Categories c ON p.CategoryId = c.Id
            WHERE p.IsActive = 1
            ORDER BY (p.StockQuantity * p.Price) DESC";

        var products = await _unitOfWork.Connection.QueryAsync<Product, string, Product>(
            sql,
            (product, categoryName) =>
            {
                product.Category = new Category { Name = categoryName };
                return product;
            },
            new { Count = count },
            splitOn: "CategoryName",
            transaction: _unitOfWork.Transaction
        );

        return products;
    }

    public async Task<bool> BulkUpdateStockAsync(Dictionary<int, int> stockUpdates)
    {
        if (!stockUpdates.Any()) return true;

        var sql = new StringBuilder();
        var parameters = new DynamicParameters();

        sql.AppendLine("BEGIN TRANSACTION;");
        sql.AppendLine("BEGIN TRY");

        for (int i = 0; i < stockUpdates.Count; i++)
        {
            var kvp = stockUpdates.ElementAt(i);
            sql.AppendLine($"UPDATE Products SET StockQuantity = @Stock{i}, UpdatedAt = @UpdatedAt WHERE Id = @Id{i};");
            parameters.Add($"Id{i}", kvp.Key);
            parameters.Add($"Stock{i}", kvp.Value);
        }

        parameters.Add("UpdatedAt", DateTime.UtcNow);

        sql.AppendLine("COMMIT TRANSACTION;");
        sql.AppendLine("END TRY");
        sql.AppendLine("BEGIN CATCH");
        sql.AppendLine("ROLLBACK TRANSACTION;");
        sql.AppendLine("THROW;");
        sql.AppendLine("END CATCH");

        try
        {
            await _unitOfWork.Connection.ExecuteAsync(sql.ToString(), parameters, _unitOfWork.Transaction);
            return true;
        }
        catch
        {
            return false;
        }
    }

    private static string GetOrderByClause(string? sortBy, string? sortDirection)
    {
        var validSortColumns = new Dictionary<string, string>
        {
            { "Name", "p.Name" },
            { "Price", "p.Price" },
            { "StockQuantity", "p.StockQuantity" },
            { "CreatedAt", "p.CreatedAt" },
            { "Category", "c.Name" }
        };

        var column = validSortColumns.GetValueOrDefault(sortBy ?? "Name", "p.Name");
        var direction = sortDirection?.ToUpper() == "DESC" ? "DESC" : "ASC";

        return $"ORDER BY {column} {direction}";
    }
}
