namespace Faturamento.Models;

public class InvoiceSequence
{
    public int Id { get; set; }
    public string Name { get; set; } = null!;
    public long LastNumber { get; set; }
}
