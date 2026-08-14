using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;
using Pomelo.EntityFrameworkCore.MySql.Infrastructure;

namespace Estoque.Data;

public class DesignTimeDbContextFactory : IDesignTimeDbContextFactory<EstoqueDbContext>
{
    public EstoqueDbContext CreateDbContext(string[] args)
    {
        var options = new DbContextOptionsBuilder<EstoqueDbContext>();
        // Use a fixed server version to avoid AutoDetect at design time
        var conn = "server=127.0.0.1;user=root;password=;database=estoque_db";
        options.UseMySql(conn, new MySqlServerVersion(new Version(8, 0, 32)));
        return new EstoqueDbContext(options.Options);
    }
}
