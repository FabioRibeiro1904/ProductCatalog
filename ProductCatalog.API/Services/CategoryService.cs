using AutoMapper;
using ProductCatalog.API.DTOs;
using ProductCatalog.API.Models;
using ProductCatalog.API.Repositories;
using ProductCatalog.API.Data;

namespace ProductCatalog.API.Services;

public interface ICategoryService
{
    Task<ApiResponseDto<IEnumerable<CategoryDto>>> GetAllAsync();
    Task<ApiResponseDto<CategoryDto>> GetByIdAsync(int id);
    Task<ApiResponseDto<CategoryDto>> CreateAsync(CreateCategoryDto createDto);
    Task<ApiResponseDto<CategoryDto>> UpdateAsync(int id, UpdateCategoryDto updateDto);
    Task<ApiResponseDto<bool>> DeleteAsync(int id);
    Task<ApiResponseDto<PagedResultDto<CategoryDto>>> GetPagedAsync(CategoryFilterDto filter);
}

public class CategoryService : ICategoryService
{
    private readonly ICategoryRepository _categoryRepository;
    private readonly IMapper _mapper;
    private readonly IUnitOfWork _unitOfWork;

    public CategoryService(
        ICategoryRepository categoryRepository,
        IMapper mapper,
        IUnitOfWork unitOfWork)
    {
        _categoryRepository = categoryRepository;
        _mapper = mapper;
        _unitOfWork = unitOfWork;
    }

    public async Task<ApiResponseDto<IEnumerable<CategoryDto>>> GetAllAsync()
    {
        try
        {
            var categories = await _categoryRepository.GetAllAsync();
            var categoryDtos = _mapper.Map<IEnumerable<CategoryDto>>(categories);

            return new ApiResponseDto<IEnumerable<CategoryDto>>
            {
                Success = true,
                Data = categoryDtos,
                Message = "Categories retrieved successfully"
            };
        }
        catch (Exception ex)
        {
            return new ApiResponseDto<IEnumerable<CategoryDto>>
            {
                Success = false,
                Message = "Error retrieving categories",
                Errors = [ex.Message]
            };
        }
    }

    public async Task<ApiResponseDto<CategoryDto>> GetByIdAsync(int id)
    {
        try
        {
            var category = await _categoryRepository.GetByIdAsync(id);
            if (category == null)
            {
                return new ApiResponseDto<CategoryDto>
                {
                    Success = false,
                    Message = "Category not found"
                };
            }

            var categoryDto = _mapper.Map<CategoryDto>(category);
            return new ApiResponseDto<CategoryDto>
            {
                Success = true,
                Data = categoryDto,
                Message = "Category retrieved successfully"
            };
        }
        catch (Exception ex)
        {
            return new ApiResponseDto<CategoryDto>
            {
                Success = false,
                Message = "Error retrieving category",
                Errors = [ex.Message]
            };
        }
    }

    public async Task<ApiResponseDto<CategoryDto>> CreateAsync(CreateCategoryDto createDto)
    {
        try
        {
            _unitOfWork.BeginTransaction();

            
            if (createDto.ParentCategoryId.HasValue && 
                !await _categoryRepository.ExistsAsync(createDto.ParentCategoryId.Value))
            {
                return new ApiResponseDto<CategoryDto>
                {
                    Success = false,
                    Message = "Parent category not found"
                };
            }

            var category = _mapper.Map<Category>(createDto);
            var categoryId = await _categoryRepository.CreateAsync(category);

            _unitOfWork.Commit();

            
            var createdCategory = await _categoryRepository.GetByIdAsync(categoryId);
            var categoryDto = _mapper.Map<CategoryDto>(createdCategory);

            return new ApiResponseDto<CategoryDto>
            {
                Success = true,
                Data = categoryDto,
                Message = "Category created successfully"
            };
        }
        catch (Exception ex)
        {
            _unitOfWork.Rollback();
            return new ApiResponseDto<CategoryDto>
            {
                Success = false,
                Message = "Error creating category",
                Errors = [ex.Message]
            };
        }
    }

    public async Task<ApiResponseDto<CategoryDto>> UpdateAsync(int id, UpdateCategoryDto updateDto)
    {
        try
        {
            _unitOfWork.BeginTransaction();

            var existingCategory = await _categoryRepository.GetByIdAsync(id);
            if (existingCategory == null)
            {
                return new ApiResponseDto<CategoryDto>
                {
                    Success = false,
                    Message = "Category not found"
                };
            }

            
            if (updateDto.ParentCategoryId.HasValue && 
                !await _categoryRepository.ExistsAsync(updateDto.ParentCategoryId.Value))
            {
                return new ApiResponseDto<CategoryDto>
                {
                    Success = false,
                    Message = "Parent category not found"
                };
            }

            
            if (updateDto.ParentCategoryId == id)
            {
                return new ApiResponseDto<CategoryDto>
                {
                    Success = false,
                    Message = "Category cannot be its own parent"
                };
            }

            _mapper.Map(updateDto, existingCategory);
            await _categoryRepository.UpdateAsync(existingCategory);

            _unitOfWork.Commit();

            var updatedCategory = await _categoryRepository.GetByIdAsync(id);
            var categoryDto = _mapper.Map<CategoryDto>(updatedCategory);

            return new ApiResponseDto<CategoryDto>
            {
                Success = true,
                Data = categoryDto,
                Message = "Category updated successfully"
            };
        }
        catch (Exception ex)
        {
            _unitOfWork.Rollback();
            return new ApiResponseDto<CategoryDto>
            {
                Success = false,
                Message = "Error updating category",
                Errors = [ex.Message]
            };
        }
    }

    public async Task<ApiResponseDto<bool>> DeleteAsync(int id)
    {
        try
        {
            _unitOfWork.BeginTransaction();

            if (!await _categoryRepository.ExistsAsync(id))
            {
                return new ApiResponseDto<bool>
                {
                    Success = false,
                    Message = "Category not found"
                };
            }

            
            var hasProducts = await _categoryRepository.HasProductsAsync(id);
            if (hasProducts)
            {
                return new ApiResponseDto<bool>
                {
                    Success = false,
                    Message = "Cannot delete category that contains products"
                };
            }

            var result = await _categoryRepository.DeleteAsync(id);
            _unitOfWork.Commit();

            return new ApiResponseDto<bool>
            {
                Success = result,
                Data = result,
                Message = result ? "Category deleted successfully" : "Failed to delete category"
            };
        }
        catch (Exception ex)
        {
            _unitOfWork.Rollback();
            return new ApiResponseDto<bool>
            {
                Success = false,
                Message = "Error deleting category",
                Errors = [ex.Message]
            };
        }
    }

    public async Task<ApiResponseDto<PagedResultDto<CategoryDto>>> GetPagedAsync(CategoryFilterDto filter)
    {
        try
        {
            var result = await _categoryRepository.GetPagedAsync(filter);
            return new ApiResponseDto<PagedResultDto<CategoryDto>>
            {
                Success = true,
                Data = result,
                Message = "Categories retrieved successfully"
            };
        }
        catch (Exception ex)
        {
            return new ApiResponseDto<PagedResultDto<CategoryDto>>
            {
                Success = false,
                Message = "Error retrieving categories",
                Errors = [ex.Message]
            };
        }
    }
}
