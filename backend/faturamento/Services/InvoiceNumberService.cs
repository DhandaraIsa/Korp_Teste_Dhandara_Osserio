using System.Data;
using System.Data.Common;
using Microsoft.EntityFrameworkCore;
using Faturamento.Data;

namespace Faturamento.Services;

public class InvoiceNumberService
{
    private readonly BillingDbContext _db;

    public InvoiceNumberService(BillingDbContext db)
    {
        _db = db;
    }

    // Returns next number in a safe, atomic way using MySQL LAST_INSERT_ID trick
    public async Task<long> GetNextAsync(string sequenceName = "NotasFiscais", CancellationToken cancellationToken = default)
    {
        var conn = _db.Database.GetDbConnection();
        await conn.OpenAsync(cancellationToken);

        await using var tx = await conn.BeginTransactionAsync(IsolationLevel.ReadCommitted, cancellationToken);
        try
        {
            await using var cmd = conn.CreateCommand();
            cmd.Transaction = tx;
            cmd.CommandText = "UPDATE InvoiceSequences SET LastNumber = LAST_INSERT_ID(LastNumber + 1) WHERE Name = @name";

            var p = cmd.CreateParameter();
            p.ParameterName = "@name";
            p.Value = sequenceName;
            cmd.Parameters.Add(p);

            var updated = await cmd.ExecuteNonQueryAsync(cancellationToken);

            if (updated == 0)
            {
                // insert initial row with LastNumber = 1
                cmd.Parameters.Clear();
                cmd.CommandText = "INSERT INTO InvoiceSequences (Name, LastNumber) VALUES (@name, 1)";
                var p2 = cmd.CreateParameter();
                p2.ParameterName = "@name";
                p2.Value = sequenceName;
                cmd.Parameters.Add(p2);
                await cmd.ExecuteNonQueryAsync(cancellationToken);

                cmd.Parameters.Clear();
                cmd.CommandText = "SELECT LAST_INSERT_ID()";
                var valObj2 = await cmd.ExecuteScalarAsync(cancellationToken);
                var val2 = Convert.ToInt64(valObj2);
                await tx.CommitAsync(cancellationToken);
                await conn.CloseAsync();
                return val2;
            }

            // retrieve the incremented value
            cmd.Parameters.Clear();
            cmd.CommandText = "SELECT LAST_INSERT_ID()";
            var valObj = await cmd.ExecuteScalarAsync(cancellationToken);
            var val = Convert.ToInt64(valObj);

            await tx.CommitAsync(cancellationToken);
            await conn.CloseAsync();
            return val;
        }
        catch
        {
            await tx.RollbackAsync(cancellationToken);
            await conn.CloseAsync();
            throw;
        }
    }
}
