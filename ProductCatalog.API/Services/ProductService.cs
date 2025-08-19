using AutoMapper;
using ProductCatalog.API.DTOs;
using ProductCatalog.API.Models;
using ProductCatalog.API.Repositories;
using ProductCatalog.API.Data;

namespace ProductCatalog.API.Services;

public interface IProductService
{
    Task<ApiResponseDto<IEnumerable<ProductDto>>> GetAllAsync();
    Task<ApiResponseDto<ProductDto>> GetByIdAsync(int id);
    Task<ApiResponseDto<ProductDto>> CreateAsync(CreateProductDto createDto);
    Task<ApiResponseDto<ProductDto>> UpdateAsync(int id, UpdateProductDto updateDto);
    Task<ApiResponseDto<bool>> DeleteAsync(int id);
    Task<ApiResponseDto<PagedResultDto<ProductDto>>> GetPagedAsync(ProductFilterDto filter);
    Task<ApiResponseDto<IEnumerable<ProductDto>>> GetByCategoryAsync(int categoryId);
}

public class ProductService : IProductService
{
    private readonly IProductRepository _productRepository;
    private readonly ICategoryRepository _categoryRepository;
    private readonly IMapper _mapper;
    private readonly IUnitOfWork _unitOfWork;

    public ProductService(
        IProductRepository productRepository,
        ICategoryRepository categoryRepository,
        IMapper mapper,
        IUnitOfWork unitOfWork)
    {
        _productRepository = productRepository;
        _categoryRepository = categoryRepository;
        _mapper = mapper;
        _unitOfWork = unitOfWork;
    }

    public async Task<ApiResponseDto<IEnumerable<ProductDto>>> GetAllAsync()
    {
        try
        {
            var products = await _productRepository.GetAllAsync();
            var productDtos = _mapper.Map<IEnumerable<ProductDto>>(products);

            return new ApiResponseDto<IEnumerable<ProductDto>>
            {
                Success = true,
                Data = productDtos,
                Message = "Products retrieved successfully"
            };
        }
        catch (Exception ex)
        {
            return new ApiResponseDto<IEnumerable<ProductDto>>
            {
                Success = false,
                Message = "Error retrieving products",
                Errors = [ex.Message]
            };
        }
    }

    public async Task<ApiResponseDto<ProductDto>> GetByIdAsync(int id)
    {
        try
        {
            var product = await _productRepository.GetByIdAsync(id);
            if (product == null)
            {
                return new ApiResponseDto<ProductDto>
                {
                    Success = false,
                    Message = "Product not found"
                };
            }

            var productDto = _mapper.Map<ProductDto>(product);
            return new ApiResponseDto<ProductDto>
            {
                Success = true,
                Data = productDto,
                Message = "Product retrieved successfully"
            };
        }
        catch (Exception ex)
        {
            return new ApiResponseDto<ProductDto>
            {
                Success = false,
                Message = "Error retrieving product",
                Errors = [ex.Message]
            };
        }
    }

    public async Task<ApiResponseDto<ProductDto>> CreateAsync(CreateProductDto createDto)
    {
        try
        {
            _unitOfWork.BeginTransaction();

            
            if (!await _categoryRepository.ExistsAsync(createDto.CategoryId))
            {
                return new ApiResponseDto<ProductDto>
                {
                    Success = false,
                    Message = "Category not found"
                };
            }

            
            if (await _productRepository.SkuExistsAsync(createDto.SKU))
            {
                return new ApiResponseDto<ProductDto>
                {
                    Success = false,
                    Message = "SKU already exists"
                };
            }

            var product = _mapper.Map<Product>(createDto);
            var productId = await _productRepository.CreateAsync(product);

            _unitOfWork.Commit();

            
            var createdProduct = await _productRepository.GetByIdAsync(productId);
            var productDto = _mapper.Map<ProductDto>(createdProduct);

            return new ApiResponseDto<ProductDto>
            {
                Success = true,
                Data = productDto,
                Message = "Product created successfully"
            };
        }
        catch (Exception ex)
        {
            _unitOfWork.Rollback();
            return new ApiResponseDto<ProductDto>
            {
                Success = false,
                Message = "Error creating product",
                Errors = [ex.Message]
            };
        }
    }

    public async Task<ApiResponseDto<ProductDto>> UpdateAsync(int id, UpdateProductDto updateDto)
    {
        try
        {
            _unitOfWork.BeginTransaction();

            var existingProduct = await _productRepository.GetByIdAsync(id);
            if (existingProduct == null)
            {
                return new ApiResponseDto<ProductDto>
                {
                    Success = false,
                    Message = "Product not found"
                };
            }

            
            if (!await _categoryRepository.ExistsAsync(updateDto.CategoryId))
            {
                return new ApiResponseDto<ProductDto>
                {
                    Success = false,
                    Message = "Category not found"
                };
            }

            _mapper.Map(updateDto, existingProduct);
            await _productRepository.UpdateAsync(existingProduct);

            _unitOfWork.Commit();

            var updatedProduct = await _productRepository.GetByIdAsync(id);
            var productDto = _mapper.Map<ProductDto>(updatedProduct);

            return new ApiResponseDto<ProductDto>
            {
                Success = true,
                Data = productDto,
                Message = "Product updated successfully"
            };
        }
        catch (Exception ex)
        {
            _unitOfWork.Rollback();
            return new ApiResponseDto<ProductDto>
            {
                Success = false,
                Message = "Error updating product",
                Errors = [ex.Message]
            };
        }
    }

    public async Task<ApiResponseDto<bool>> DeleteAsync(int id)
    {
        try
        {
            _unitOfWork.BeginTransaction();

            if (!await _productRepository.ExistsAsync(id))
            {
                return new ApiResponseDto<bool>
                {
                    Success = false,
                    Message = "Product not found"
                };
            }

            var result = await _productRepository.DeleteAsync(id);
            _unitOfWork.Commit();

            return new ApiResponseDto<bool>
            {
                Success = result,
                Data = result,
                Message = result ? "Product deleted successfully" : "Failed to delete product"
            };
        }
        catch (Exception ex)
        {
            _unitOfWork.Rollback();
            return new ApiResponseDto<bool>
            {
                Success = false,
                Message = "Error deleting product",
                Errors = [ex.Message]
            };
        }
    }

    public async Task<ApiResponseDto<PagedResultDto<ProductDto>>> GetPagedAsync(ProductFilterDto filter)
    {
        try
        {
            var result = await _productRepository.GetPagedAsync(filter);
            return new ApiResponseDto<PagedResultDto<ProductDto>>
            {
                Success = true,
                Data = result,
                Message = "Products retrieved successfully"
            };
        }
        catch (Exception ex)
        {
            return new ApiResponseDto<PagedResultDto<ProductDto>>
            {
                Success = false,
                Message = "Error retrieving products",
                Errors = [ex.Message]
            };
        }
    }

    public async Task<ApiResponseDto<IEnumerable<ProductDto>>> GetByCategoryAsync(int categoryId)
    {
        try
        {
            if (!await _categoryRepository.ExistsAsync(categoryId))
            {
                return new ApiResponseDto<IEnumerable<ProductDto>>
                {
                    Success = false,
                    Message = "Category not found"
                };
            }

            var products = await _productRepository.GetByCategoryIdAsync(categoryId);
            var productDtos = _mapper.Map<IEnumerable<ProductDto>>(products);

            return new ApiResponseDto<IEnumerable<ProductDto>>
            {
                Success = true,
                Data = productDtos,
                Message = "Products retrieved successfully"
            };
        }
        catch (Exception ex)
        {
            return new ApiResponseDto<IEnumerable<ProductDto>>
            {
                Success = false,
                Message = "Error retrieving products",
                Errors = [ex.Message]
            };
        }
    }
}
