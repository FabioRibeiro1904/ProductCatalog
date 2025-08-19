using System.Data;
using Dapper;
using ProductCatalog.API.Models;
using System.Text;

namespace ProductCatalog.API.Data;

public class AppDbContext : IDbContext
{
    private readonly IDbConnectionFactory _connectionFactory;

    public AppDbContext(IDbConnectionFactory connectionFactory)
    {
        _connectionFactory = connectionFactory;
    }

    public async Task InitializeDatabaseAsync()
    {
        try
        {
            using var connection = _connectionFactory.CreateConnection();
            
            await CreateTablesAsync(connection);
            
            await SeedDataAsync(connection);
        }
        catch
        {
            throw;
        }
    }

    public async Task<bool> TestConnectionAsync()
    {
        try
        {
            using var connection = _connectionFactory.CreateConnection();
            await connection.ExecuteScalarAsync<int>("SELECT 1");
            return true;
        }
        catch
        {
            return false;
        }
    }

    public async Task MigrateAsync()
    {
        await InitializeDatabaseAsync();
    }

    private async Task CreateTablesAsync(IDbConnection connection)
    {
        var createTablesSql = @"
            CREATE TABLE IF NOT EXISTS Categories (
                Id INTEGER PRIMARY KEY AUTOINCREMENT,
                Name TEXT NOT NULL,
                Description TEXT,
                ParentCategoryId INTEGER,
                IsActive INTEGER NOT NULL DEFAULT 1,
                CreatedAt TEXT NOT NULL DEFAULT (datetime('now')),
                UpdatedAt TEXT NOT NULL DEFAULT (datetime('now')),
                ImageUrl TEXT,
                FOREIGN KEY (ParentCategoryId) REFERENCES Categories(Id)
            );

            CREATE TABLE IF NOT EXISTS Products (
                Id INTEGER PRIMARY KEY AUTOINCREMENT,
                Name TEXT NOT NULL,
                Description TEXT,
                Price REAL NOT NULL,
                SKU TEXT NOT NULL UNIQUE,
                StockQuantity INTEGER NOT NULL DEFAULT 0,
                CategoryId INTEGER NOT NULL,
                IsActive INTEGER NOT NULL DEFAULT 1,
                CreatedAt TEXT NOT NULL DEFAULT (datetime('now')),
                UpdatedAt TEXT NOT NULL DEFAULT (datetime('now')),
                ImageUrl TEXT,
                Weight REAL,
                Dimensions TEXT,
                Brand TEXT,
                FOREIGN KEY (CategoryId) REFERENCES Categories(Id)
            );

            CREATE TABLE IF NOT EXISTS Users (
                Id INTEGER PRIMARY KEY AUTOINCREMENT,
                Username TEXT NOT NULL UNIQUE,
                Email TEXT NOT NULL UNIQUE,
                PasswordHash TEXT NOT NULL,
                Role TEXT NOT NULL DEFAULT 'User',
                CreatedAt TEXT NOT NULL DEFAULT (datetime('now')),
                UpdatedAt TEXT NOT NULL DEFAULT (datetime('now')),
                LastLoginAt TEXT
            );

            CREATE INDEX IF NOT EXISTS IX_Products_CategoryId ON Products(CategoryId);
            CREATE INDEX IF NOT EXISTS IX_Products_SKU ON Products(SKU);
            CREATE INDEX IF NOT EXISTS IX_Products_IsActive ON Products(IsActive);
            CREATE INDEX IF NOT EXISTS IX_Categories_IsActive ON Categories(IsActive);
            CREATE INDEX IF NOT EXISTS IX_Users_Username ON Users(Username);
            CREATE INDEX IF NOT EXISTS IX_Users_Email ON Users(Email);
        ";

        await connection.ExecuteAsync(createTablesSql);
    }

    private async Task SeedDataAsync(IDbConnection connection)
    {
        
        var userCount = await connection.QuerySingleAsync<int>("SELECT COUNT(*) FROM Users");
        if (userCount == 0)
        {
            
            var passwordHash = BCrypt.Net.BCrypt.HashPassword("password");
            var userSql = @"
                INSERT INTO Users (Username, Email, PasswordHash, Role) VALUES
                ('admin', 'admin@productcatalog.com', @PasswordHash, 'Admin');
            ";
            
            await connection.ExecuteAsync(userSql, new { PasswordHash = passwordHash });
        }

        var categoryCount = await connection.QuerySingleAsync<int>("SELECT COUNT(*) FROM Categories");
        if (categoryCount > 0) return;

        var categorySql = @"
            INSERT INTO Categories (Name, Description, ParentCategoryId) VALUES
            ('Eletrônicos', 'Produtos eletrônicos em geral', NULL),
            ('Smartphones', 'Telefones celulares e acessórios', 1),
            ('Laptops', 'Notebooks e laptops', 1),
            ('Roupas', 'Vestuário em geral', NULL),
            ('Masculino', 'Roupas masculinas', 4),
            ('Feminino', 'Roupas femininas', 4),
            ('Casa e Jardim', 'Produtos para casa', NULL),
            ('Móveis', 'Móveis para casa', 7),
            ('Decoração', 'Itens de decoração', 7),
            ('Livros', 'Livros e publicações', NULL);
        ";

        await connection.ExecuteAsync(categorySql);

        var productSql = @"
            INSERT INTO Products (Name, Description, Price, SKU, StockQuantity, CategoryId) VALUES
            ('iPhone 15 Pro', 'Smartphone Apple mais recente', 5999.99, 'IPH15PRO', 25, 2),
            ('Samsung Galaxy S24', 'Smartphone Samsung topo de linha', 4999.99, 'SGS24', 30, 2),
            ('MacBook Pro M3', 'Notebook Apple com chip M3', 12999.99, 'MBPM3', 15, 3),
            ('Dell XPS 13', 'Notebook Dell ultrabook', 8999.99, 'DXPS13', 20, 3),
            ('Camiseta Polo', 'Camiseta polo masculina', 89.99, 'CPOLO', 100, 5),
            ('Vestido Floral', 'Vestido feminino estampado', 149.99, 'VFLORAL', 50, 6),
            ('Sofá 3 Lugares', 'Sofá confortável para sala', 1899.99, 'SF3L', 8, 8),
            ('Quadro Decorativo', 'Quadro para decoração', 199.99, 'QDEC', 25, 9),
            ('Livro Programação', 'Livro sobre desenvolvimento', 79.99, 'LPROG', 40, 10);
        ";

        await connection.ExecuteAsync(productSql);
    }
}
