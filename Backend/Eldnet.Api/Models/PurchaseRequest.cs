
namespace Eldnet.Api.Models;

public class PurchaseRequest
{
    public int Id { get; set; }

    public int BookId { get; set; }
    public Book? Book { get; set; }

    public string BuyerId { get; set; } = string.Empty;
    public string BuyerName { get; set; } = string.Empty;

    public string SellerId { get; set; } = string.Empty;

    public string Message { get; set; } = string.Empty;

    // Pending, Accepted, or Declined
    public string Status { get; set; } = "Pending";

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
