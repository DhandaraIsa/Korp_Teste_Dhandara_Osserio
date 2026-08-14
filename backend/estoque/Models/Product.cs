using System.ComponentModel.DataAnnotations;

namespace Estoque.Models;

public class Product
{
    public int Id { get; set; }

    [Required]
    public string Code { get; set; } = null!;

    [Required]
    public string Description { get; set; } = null!;

    public int Balance { get; set; }
}
