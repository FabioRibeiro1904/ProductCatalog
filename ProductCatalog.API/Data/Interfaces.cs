using System.Data;

namespace ProductCatalog.API.Data;

public interface IDbConnectionFactory
{
    IDbConnection CreateConnection();
}

public interface IUnitOfWork : IDisposable
{
    IDbConnection Connection { get; }
    IDbTransaction? Transaction { get; }
    void BeginTransaction();
    void Commit();
    void Rollback();
}

public interface IDbContext
{
    Task InitializeDatabaseAsync();
    Task<bool> TestConnectionAsync();
    Task MigrateAsync();
}
