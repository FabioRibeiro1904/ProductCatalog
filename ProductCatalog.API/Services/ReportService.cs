using Dapper;
using ProductCatalog.API.Data;
using ProductCatalog.API.DTOs;

namespace ProductCatalog.API.Services;

public interface IReportService
{
    Task<ProductStatisticsDto> GetProductStatisticsAsync();
    Task<IEnumerable<CategoryReportDto>> GetCategoryReportAsync();
    Task<IEnumerable<ProductPerformanceDto>> GetTopPerformingProductsAsync(int count = 10);
    Task<IEnumerable<StockReportDto>> GetLowStockReportAsync(int threshold = 10);
}

public class ReportService : IReportService
{
    private readonly IUnitOfWork _unitOfWork;

    public ReportService(IUnitOfWork unitOfWork)
    {
        _unitOfWork = unitOfWork;
    }

    public async Task<ProductStatisticsDto> GetProductStatisticsAsync()
    {
        const string sql = @"
            SELECT 
                COUNT(*) as TotalProducts,
                COUNT(CASE WHEN IsActive = 1 THEN 1 END) as ActiveProducts,
                COUNT(CASE WHEN IsActive = 0 THEN 1 END) as InactiveProducts,
                COUNT(CASE WHEN StockQuantity = 0 THEN 1 END) as OutOfStockProducts,
                COUNT(CASE WHEN StockQuantity > 0 AND StockQuantity <= 10 THEN 1 END) as LowStockProducts,
                AVG(CASE WHEN IsActive = 1 THEN Price END) as AveragePrice,
                MIN(CASE WHEN IsActive = 1 THEN Price END) as MinPrice,
                MAX(CASE WHEN IsActive = 1 THEN Price END) as MaxPrice,
                SUM(CASE WHEN IsActive = 1 THEN StockQuantity * Price END) as TotalInventoryValue
            FROM Products";

        var result = await _unitOfWork.Connection.QuerySingleAsync<ProductStatisticsDto>(sql, transaction: _unitOfWork.Transaction);
        
        return result;
    }

    public async Task<IEnumerable<CategoryReportDto>> GetCategoryReportAsync()
    {
        const string sql = @"
            SELECT 
                c.Id,
                c.Name,
                COUNT(p.Id) as ProductCount,
                AVG(p.Price) as AveragePrice,
                SUM(p.StockQuantity) as TotalStock,
                SUM(p.StockQuantity * p.Price) as InventoryValue,
                COUNT(CASE WHEN p.StockQuantity = 0 THEN 1 END) as OutOfStockCount
            FROM Categories c
            LEFT JOIN Products p ON c.Id = p.CategoryId AND p.IsActive = 1
            WHERE c.IsActive = 1
            GROUP BY c.Id, c.Name
            ORDER BY ProductCount DESC";

        var result = await _unitOfWork.Connection.QueryAsync<CategoryReportDto>(sql, transaction: _unitOfWork.Transaction);
        
        return result;
    }

    public async Task<IEnumerable<ProductPerformanceDto>> GetTopPerformingProductsAsync(int count = 10)
    {
        const string sql = @"
            SELECT TOP(@Count)
                p.Id,
                p.Name,
                p.SKU,
                c.Name as CategoryName,
                p.Price,
                p.StockQuantity,
                (p.Price * p.StockQuantity) as InventoryValue,
                CASE 
                    WHEN p.StockQuantity = 0 THEN 'Out of Stock'
                    WHEN p.StockQuantity <= 10 THEN 'Low Stock'
                    WHEN p.StockQuantity <= 50 THEN 'Medium Stock'
                    ELSE 'High Stock'
                END as StockStatus,
                p.CreatedAt
            FROM Products p
            INNER JOIN Categories c ON p.CategoryId = c.Id
            WHERE p.IsActive = 1
            ORDER BY (p.Price * p.StockQuantity) DESC";

        var result = await _unitOfWork.Connection.QueryAsync<ProductPerformanceDto>(
            sql, 
            new { Count = count }, 
            transaction: _unitOfWork.Transaction
        );

        return result;
    }

    public async Task<IEnumerable<StockReportDto>> GetLowStockReportAsync(int threshold = 10)
    {
        const string sql = @"
            SELECT 
                p.Id,
                p.Name,
                p.SKU,
                c.Name as CategoryName,
                p.StockQuantity,
                p.Price,
                (p.Price * p.StockQuantity) as CurrentValue,
                (p.Price * @Threshold) as RecommendedValue,
                (@Threshold - p.StockQuantity) as QuantityToOrder,
                p.UpdatedAt as LastUpdated
            FROM Products p
            INNER JOIN Categories c ON p.CategoryId = c.Id
            WHERE p.IsActive = 1 AND p.StockQuantity <= @Threshold
            ORDER BY p.StockQuantity ASC, p.Price DESC";

        var result = await _unitOfWork.Connection.QueryAsync<StockReportDto>(
            sql,
            new { Threshold = threshold },
            transaction: _unitOfWork.Transaction
        );

        return result;
    }
}


public class ProductStatisticsDto
{
    public int TotalProducts { get; set; }
    public int ActiveProducts { get; set; }
    public int InactiveProducts { get; set; }
    public int OutOfStockProducts { get; set; }
    public int LowStockProducts { get; set; }
    public decimal AveragePrice { get; set; }
    public decimal MinPrice { get; set; }
    public decimal MaxPrice { get; set; }
    public decimal TotalInventoryValue { get; set; }
}

public class CategoryReportDto
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public int ProductCount { get; set; }
    public decimal AveragePrice { get; set; }
    public int TotalStock { get; set; }
    public decimal InventoryValue { get; set; }
    public int OutOfStockCount { get; set; }
}

public class ProductPerformanceDto
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string SKU { get; set; } = string.Empty;
    public string CategoryName { get; set; } = string.Empty;
    public decimal Price { get; set; }
    public int StockQuantity { get; set; }
    public decimal InventoryValue { get; set; }
    public string StockStatus { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
}

public class StockReportDto
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string SKU { get; set; } = string.Empty;
    public string CategoryName { get; set; } = string.Empty;
    public int StockQuantity { get; set; }
    public decimal Price { get; set; }
    public decimal CurrentValue { get; set; }
    public decimal RecommendedValue { get; set; }
    public int QuantityToOrder { get; set; }
    public DateTime LastUpdated { get; set; }
}
