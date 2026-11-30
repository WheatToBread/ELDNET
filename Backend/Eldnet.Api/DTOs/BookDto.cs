using System.ComponentModel.DataAnnotations;

namespace Eldnet.Api.DTOs
{
    public class BookDto
    {
        [Required, StringLength(200)]
        public string Title { get; set; } = string.Empty;

        [Range(1, 100000, ErrorMessage = "Price must be between 1 and 100,000")]
        public decimal Price { get; set; }

        [StringLength(50)] public string Subject { get; set; } = string.Empty;
        [StringLength(50)] public string Condition { get; set; } = string.Empty;
        [StringLength(24)] public string Course { get; set; } = string.Empty;
        [StringLength(200)] public string Note { get; set; } = string.Empty;
        [StringLength(200)] public string ConditionDetails { get; set; } = string.Empty;
        [StringLength(100)] public string Edition { get; set; } = string.Empty;
        [StringLength(100)] public string Location { get; set; } = string.Empty;
    }
}