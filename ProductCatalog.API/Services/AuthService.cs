using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using BCrypt.Net;
using ProductCatalog.API.Models;
using ProductCatalog.API.DTOs;
using ProductCatalog.API.Repositories;
using ProductCatalog.API.Data;
using AutoMapper;

namespace ProductCatalog.API.Services;

public interface IAuthService
{
    Task<ApiResponseDto<AuthResponseDto>> LoginAsync(LoginDto loginDto);
    Task<ApiResponseDto<AuthResponseDto>> RegisterAsync(RegisterDto registerDto);
}

public class AuthService : IAuthService
{
    private readonly IUserRepository _userRepository;
    private readonly IConfiguration _configuration;
    private readonly IUnitOfWork _unitOfWork;
    private readonly IMapper _mapper;

    public AuthService(
        IUserRepository userRepository,
        IConfiguration configuration,
        IUnitOfWork unitOfWork,
        IMapper mapper)
    {
        _userRepository = userRepository;
        _configuration = configuration;
        _unitOfWork = unitOfWork;
        _mapper = mapper;
    }

    public async Task<ApiResponseDto<AuthResponseDto>> LoginAsync(LoginDto loginDto)
    {
        try
        {
            var user = await _userRepository.GetByUsernameAsync(loginDto.Username);
            
            if (user == null || !BCrypt.Net.BCrypt.Verify(loginDto.Password, user.PasswordHash))
            {
                return new ApiResponseDto<AuthResponseDto>
                {
                    Success = false,
                    Message = "Invalid username or password"
                };
            }

            var token = GenerateJwtToken(user);
            var expirationTime = DateTime.UtcNow.AddMinutes(
                int.Parse(_configuration["JwtSettings:ExpirationMinutes"]!));

            
            await _userRepository.UpdateLastLoginAsync(user.Id);

            return new ApiResponseDto<AuthResponseDto>
            {
                Success = true,
                Data = new AuthResponseDto
                {
                    Token = token,
                    Username = user.Username,
                    Role = user.Role,
                    ExpiresAt = expirationTime
                },
                Message = "Login successful"
            };
        }
        catch (Exception ex)
        {
            return new ApiResponseDto<AuthResponseDto>
            {
                Success = false,
                Message = "Login failed",
                Errors = [ex.Message]
            };
        }
    }

    public async Task<ApiResponseDto<AuthResponseDto>> RegisterAsync(RegisterDto registerDto)
    {
        try
        {
            _unitOfWork.BeginTransaction();

            
            if (await _userRepository.ExistsAsync(registerDto.Username, registerDto.Email))
            {
                return new ApiResponseDto<AuthResponseDto>
                {
                    Success = false,
                    Message = "Username or email already exists"
                };
            }

            var user = _mapper.Map<User>(registerDto);
            user.PasswordHash = BCrypt.Net.BCrypt.HashPassword(registerDto.Password);
            user.Role = !string.IsNullOrEmpty(registerDto.Role) ? registerDto.Role : "User"; 

            var userId = await _userRepository.CreateAsync(user);
            user.Id = userId;

            _unitOfWork.Commit();

            var token = GenerateJwtToken(user);
            var expirationTime = DateTime.UtcNow.AddMinutes(
                int.Parse(_configuration["JwtSettings:ExpirationMinutes"]!));

            return new ApiResponseDto<AuthResponseDto>
            {
                Success = true,
                Data = new AuthResponseDto
                {
                    Token = token,
                    Username = user.Username,
                    Role = user.Role,
                    ExpiresAt = expirationTime
                },
                Message = "Registration successful"
            };
        }
        catch (Exception ex)
        {
            _unitOfWork.Rollback();
            return new ApiResponseDto<AuthResponseDto>
            {
                Success = false,
                Message = "Registration failed",
                Errors = [ex.Message]
            };
        }
    }

    private string GenerateJwtToken(User user)
    {
        var jwtSettings = _configuration.GetSection("JwtSettings");
        var secretKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtSettings["SecretKey"]!));
        var credentials = new SigningCredentials(secretKey, SecurityAlgorithms.HmacSha256);

        var claims = new[]
        {
            new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
            new Claim(ClaimTypes.Name, user.Username),
            new Claim(ClaimTypes.Email, user.Email),
            new Claim(ClaimTypes.Role, user.Role),
            new Claim("UserId", user.Id.ToString()),
            new Claim("UserRole", user.Role),
            new Claim(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString()),
            new Claim(JwtRegisteredClaimNames.Iat, 
                new DateTimeOffset(DateTime.UtcNow).ToUnixTimeSeconds().ToString(), 
                ClaimValueTypes.Integer64)
        };

        var token = new JwtSecurityToken(
            issuer: jwtSettings["Issuer"],
            audience: jwtSettings["Audience"],
            claims: claims,
            expires: DateTime.UtcNow.AddMinutes(int.Parse(jwtSettings["ExpirationMinutes"]!)),
            signingCredentials: credentials
        );

        return new JwtSecurityTokenHandler().WriteToken(token);
    }
}
