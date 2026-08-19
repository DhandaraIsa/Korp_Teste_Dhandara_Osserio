using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Faturamento.Data;
using Faturamento.Models;
using Faturamento.Services;

namespace Faturamento.Controllers;

[ApiController]
[Route("api/notas")]
public class InvoicesController : ControllerBase
{
    private readonly BillingDbContext _db;
    private readonly InvoiceNumberService _seq;
    private readonly IHttpClientFactory _http;

    public InvoicesController(BillingDbContext db, InvoiceNumberService seq, IHttpClientFactory http)
    {
        _db = db;
        _seq = seq;
        _http = http;
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] InvoiceCreateDto dto)
    {
        var invoice = new Invoice();

        invoice.Numero = await _seq.GetNextAsync();
        invoice.Status = "ABERTA";
        invoice.Items = dto.Items.Select(i => new InvoiceItem { ProductId = i.ProductId, Quantity = i.Quantity }).ToList();

        _db.Invoices.Add(invoice);
        try
        {
            await _db.SaveChangesAsync();
        }
        catch (DbUpdateException ex)
        {
            return Conflict(new { message = "Conflito ao criar nota." });
        }

        return CreatedAtAction(nameof(GetById), new { id = invoice.Id }, invoice);
    }

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var invoices = await _db.Invoices
            .Include(i => i.Items)
            .OrderBy(i => i.Id)
            .ToListAsync();

        return Ok(invoices);
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(int id)
    {
        var inv = await _db.Invoices.Include(i => i.Items).FirstOrDefaultAsync(i => i.Id == id);
        if (inv == null) return NotFound();
        return Ok(inv);
    }

    [HttpPost("{id}/imprimir")]
public async Task<IActionResult> Print(int id)
{
    var inv = await _db.Invoices
        .Include(i => i.Items)
        .FirstOrDefaultAsync(i => i.Id == id);

    if (inv == null)
    {
        return NotFound(new
        {
            message = "Nota fiscal não encontrada."
        });
    }

    if (inv.Status != "ABERTA")
    {
        return BadRequest(new
        {
            message = "Apenas notas abertas podem ser processadas."
        });
    }

    try
    {
        var client = _http.CreateClient("estoque");

        var payload = inv.Items
            .Select(i => new
            {
                productId = i.ProductId,
                quantity = i.Quantity
            })
            .ToArray();

        var res = await client.PostAsJsonAsync(
            "/api/products/reserve",
            payload
        );

        if (!res.IsSuccessStatusCode)
        {
            var text = await res.Content.ReadAsStringAsync();

            return StatusCode(
                (int)res.StatusCode,
                new
                {
                    message = "Não foi possível realizar a baixa no estoque.",
                    detail = text
                }
            );
        }

        inv.Status = "FECHADA";
        await _db.SaveChangesAsync();

        return Ok(inv);
    }
    catch (HttpRequestException)
    {
        return StatusCode(
            StatusCodes.Status503ServiceUnavailable,
            new
            {
                message = "Serviço de estoque indisponível. A nota não foi processada. Tente novamente em instantes."
            }
        );
    }
}
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> DeleteInvoice(
    int id,
    CancellationToken cancellationToken)
{
    var nota = await _db.Invoices
        .Include(n => n.Items)
        .FirstOrDefaultAsync(
            n => n.Id == id,
            cancellationToken
        );

    if (nota is null)
    {
        return NotFound(new
        {
            message = "Nota fiscal não encontrada."
        });
    }

    if (nota.Status == "FECHADA")
    {
        return Conflict(new
        {
            message = "Notas fiscais fechadas não podem ser excluídas."
        });
    }

    _db.Invoices.Remove(nota);

    await _db.SaveChangesAsync(cancellationToken);

    return NoContent();
}
}

public record InvoiceCreateDto(List<InvoiceItemDto> Items);
public record InvoiceItemDto(int ProductId, int Quantity);
