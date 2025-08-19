using Dapper;
using ProductCatalog.API.Data;
using ProductCatalog.API.Models;

namespace ProductCatalog.API.Repositories;

public class UserRepository : IUserRepository
{
    private readonly IUnitOfWork _unitOfWork;

    public UserRepository(IUnitOfWork unitOfWork)
    {
        _unitOfWork = unitOfWork;
    }

    public async Task<User?> GetByIdAsync(int id)
    {
        const string sql = "SELECT * FROM Users WHERE Id = @Id";
        return await _unitOfWork.Connection.QuerySingleOrDefaultAsync<User>(sql, new { Id = id }, _unitOfWork.Transaction);
    }

    public async Task<User?> GetByUsernameAsync(string username)
    {
        const string sql = "SELECT * FROM Users WHERE Username = @Username";
        return await _unitOfWork.Connection.QuerySingleOrDefaultAsync<User>(sql, new { Username = username }, _unitOfWork.Transaction);
    }

    public async Task<User?> GetByEmailAsync(string email)
    {
        const string sql = "SELECT * FROM Users WHERE Email = @Email";
        return await _unitOfWork.Connection.QuerySingleOrDefaultAsync<User>(sql, new { Email = email }, _unitOfWork.Transaction);
    }

    public async Task<int> CreateAsync(User user)
    {
        const string sql = @"
            INSERT INTO Users (Username, Email, PasswordHash, Role, CreatedAt)
            VALUES (@Username, @Email, @PasswordHash, @Role, @CreatedAt);
            SELECT last_insert_rowid();";

        user.CreatedAt = DateTime.UtcNow;

        var id = await _unitOfWork.Connection.QuerySingleAsync<int>(sql, user, _unitOfWork.Transaction);
        
        return id;
    }

    public async Task<bool> UpdateAsync(User user)
    {
        const string sql = @"
            UPDATE Users 
            SET Username = @Username, Email = @Email, PasswordHash = @PasswordHash, 
                Role = @Role
            WHERE Id = @Id";

        var rowsAffected = await _unitOfWork.Connection.ExecuteAsync(sql, user, _unitOfWork.Transaction);
        
        return rowsAffected > 0;
    }

    public async Task<bool> UpdateLastLoginAsync(int userId)
    {
        const string sql = "UPDATE Users SET LastLoginAt = @LastLoginAt WHERE Id = @Id";
        
        var rowsAffected = await _unitOfWork.Connection.ExecuteAsync(
            sql, 
            new { Id = userId, LastLoginAt = DateTime.UtcNow }, 
            _unitOfWork.Transaction
        );

        return rowsAffected > 0;
    }

    public async Task<bool> ExistsAsync(string username, string email)
    {
        const string sql = "SELECT COUNT(1) FROM Users WHERE (Username = @Username OR Email = @Email)";
        var count = await _unitOfWork.Connection.QuerySingleAsync<int>(
            sql, 
            new { Username = username, Email = email }, 
            _unitOfWork.Transaction
        );
        return count > 0;
    }
}
