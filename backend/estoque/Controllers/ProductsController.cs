using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Estoque.Data;
using Estoque.Models;

namespace Estoque.Controllers;

[ApiController]
[Route("api/products")]
public class ProductsController : ControllerBase
{
    private readonly EstoqueDbContext _db;

    public ProductsController(EstoqueDbContext db)
    {
        _db = db;
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] Product dto)
    {
        _db.Products.Add(dto);
        await _db.SaveChangesAsync();
        return CreatedAtAction(nameof(GetById), new { id = dto.Id }, dto);
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(int id)
    {
        var p = await _db.Products.FindAsync(id);
        if (p == null) return NotFound();
        return Ok(p);
    }

    // Reserve endpoint used by faturamento when printing
    [HttpPost("reserve")]
    public async Task<IActionResult> Reserve([FromBody] List<ReserveItem> items)
    {
        using var tx = await _db.Database.BeginTransactionAsync();
        try
        {
            foreach (var it in items)
            {
                var prod = await _db.Products.FirstOrDefaultAsync(p => p.Id == it.ProductId);
                if (prod == null) return NotFound(new { message = $"Produto {it.ProductId} não existe" });
                if (prod.Balance < it.Quantity) return Conflict(new { message = $"Saldo insuficiente para {prod.Id}" });
                prod.Balance -= it.Quantity;
                _db.Products.Update(prod);
            }

            await _db.SaveChangesAsync();
            await tx.CommitAsync();
            return Ok();
        }
        catch
        {
            await tx.RollbackAsync();
            throw;
        }
    }
}

public record ReserveItem(int ProductId, int Quantity);
