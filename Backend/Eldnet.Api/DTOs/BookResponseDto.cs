
namespace Eldnet.Api.DTOs
{
    public class BookResponseDto
    {
        public int Id { get; set; }
        public string Title { get; set; } = string.Empty;
        public decimal Price { get; set; }
        public string Subject { get; set; } = string.Empty;
        public string Condition { get; set; } = string.Empty;
        public string Course { get; set; } = string.Empty;
        public string Note { get; set; } = string.Empty;
        public string ConditionDetails { get; set; } = string.Empty;
        public string Edition { get; set; } = string.Empty;
        public string Location { get; set; } = string.Empty;
        public string SellerName { get; set; } = string.Empty;
        public bool IsMine { get; set; }
        public bool IsSold { get; set; }
    }
}
