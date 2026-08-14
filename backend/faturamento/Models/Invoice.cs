using System.ComponentModel.DataAnnotations;

namespace Faturamento.Models;

public class Invoice
{
    public int Id { get; set; }

    // Sequential number
    public long Numero { get; set; }

    [Required]
    public string Status { get; set; } = "ABERTA";

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public List<InvoiceItem> Items { get; set; } = new();
}
