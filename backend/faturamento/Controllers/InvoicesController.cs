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
        var inv = await _db.Invoices.Include(i => i.Items).FirstOrDefaultAsync(i => i.Id == id);
        if (inv == null) return NotFound();
        if (inv.Status != "ABERTA") return BadRequest(new { message = "Nota não está ABERTA." });

        // call estoque service to reserve items
        var client = _http.CreateClient("estoque");
        var payload = inv.Items.Select(i => new { productId = i.ProductId, quantity = i.Quantity }).ToArray();
        var res = await client.PostAsJsonAsync("/api/products/reserve", payload);
        if (!res.IsSuccessStatusCode)
        {
            var text = await res.Content.ReadAsStringAsync();
            return StatusCode((int)res.StatusCode, new { message = "Falha ao reservar estoque", detail = text });
        }

        inv.Status = "FECHADA";
        await _db.SaveChangesAsync();

        return Ok(inv);
    }
}

public record InvoiceCreateDto(List<InvoiceItemDto> Items);
public record InvoiceItemDto(int ProductId, int Quantity);
