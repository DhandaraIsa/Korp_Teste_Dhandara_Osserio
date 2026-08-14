using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;
using Pomelo.EntityFrameworkCore.MySql.Infrastructure;

namespace Faturamento.Data;

public class DesignTimeDbContextFactory : IDesignTimeDbContextFactory<BillingDbContext>
{
    public BillingDbContext CreateDbContext(string[] args)
    {
        var options = new DbContextOptionsBuilder<BillingDbContext>();
        var conn = "server=127.0.0.1;user=root;password=;database=faturamento_db";
        options.UseMySql(conn, new MySqlServerVersion(new Version(8, 0, 32)));
        return new BillingDbContext(options.Options);
    }
}
