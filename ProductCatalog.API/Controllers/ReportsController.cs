using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ProductCatalog.API.Services;
using ProductCatalog.API.DTOs;

namespace ProductCatalog.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class ReportsController : ControllerBase
{
    private readonly IReportService _reportService;

    public ReportsController(IReportService reportService)
    {
        _reportService = reportService;
    }

    [HttpGet("statistics")]
    public async Task<ActionResult<ApiResponseDto<ProductStatisticsDto>>> GetStatistics()
    {
        try
        {
            var statistics = await _reportService.GetProductStatisticsAsync();
            return Ok(new ApiResponseDto<ProductStatisticsDto>
            {
                Success = true,
                Data = statistics,
                Message = "Statistics retrieved successfully"
            });
        }
        catch (Exception ex)
        {
            return BadRequest(new ApiResponseDto<ProductStatisticsDto>
            {
                Success = false,
                Message = "Error retrieving statistics",
                Errors = [ex.Message]
            });
        }
    }

    [HttpGet("categories")]
    public async Task<ActionResult<ApiResponseDto<IEnumerable<CategoryReportDto>>>> GetCategoryReport()
    {
        try
        {
            var report = await _reportService.GetCategoryReportAsync();
            return Ok(new ApiResponseDto<IEnumerable<CategoryReportDto>>
            {
                Success = true,
                Data = report,
                Message = "Category report retrieved successfully"
            });
        }
        catch (Exception ex)
        {
            return BadRequest(new ApiResponseDto<IEnumerable<CategoryReportDto>>
            {
                Success = false,
                Message = "Error retrieving category report",
                Errors = [ex.Message]
            });
        }
    }

    [HttpGet("top-products")]
    public async Task<ActionResult<ApiResponseDto<IEnumerable<ProductPerformanceDto>>>> GetTopProducts([FromQuery] int count = 10)
    {
        try
        {
            if (count <= 0 || count > 100)
            {
                return BadRequest(new ApiResponseDto<IEnumerable<ProductPerformanceDto>>
                {
                    Success = false,
                    Message = "Count must be between 1 and 100"
                });
            }

            var topProducts = await _reportService.GetTopPerformingProductsAsync(count);
            return Ok(new ApiResponseDto<IEnumerable<ProductPerformanceDto>>
            {
                Success = true,
                Data = topProducts,
                Message = $"Top {count} products retrieved successfully"
            });
        }
        catch (Exception ex)
        {
            return BadRequest(new ApiResponseDto<IEnumerable<ProductPerformanceDto>>
            {
                Success = false,
                Message = "Error retrieving top products",
                Errors = [ex.Message]
            });
        }
    }

    [HttpGet("low-stock")]
    public async Task<ActionResult<ApiResponseDto<IEnumerable<StockReportDto>>>> GetLowStockReport([FromQuery] int threshold = 10)
    {
        try
        {
            if (threshold <= 0)
            {
                return BadRequest(new ApiResponseDto<IEnumerable<StockReportDto>>
                {
                    Success = false,
                    Message = "Threshold must be greater than 0"
                });
            }

            var stockReport = await _reportService.GetLowStockReportAsync(threshold);
            return Ok(new ApiResponseDto<IEnumerable<StockReportDto>>
            {
                Success = true,
                Data = stockReport,
                Message = $"Low stock report retrieved successfully (threshold: {threshold})"
            });
        }
        catch (Exception ex)
        {
            return BadRequest(new ApiResponseDto<IEnumerable<StockReportDto>>
            {
                Success = false,
                Message = "Error retrieving stock report",
                Errors = [ex.Message]
            });
        }
    }
}
