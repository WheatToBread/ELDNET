
using System.IdentityModel.Tokens.Jwt;
using Eldnet.Api.Data;
using Eldnet.Api.DTOs;
using Eldnet.Api.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Eldnet.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class BooksController : ControllerBase
{
    private readonly ApplicationDbContext _db;

    public BooksController(ApplicationDbContext db)
    {
        _db = db;
    }

    private string? CurrentUserId =>
        User.FindFirst(JwtRegisteredClaimNames.Sub)?.Value;

    private string CurrentUserName =>
        User.FindFirst("name")?.Value ?? "Student";

    private static BookResponseDto ToResponse(
        Book b,
        string? userId,
        bool isSold = false) => new()
    {
        Id = b.Id,
        Title = b.Title,
        Price = b.Price,
        Subject = b.Subject,
        Condition = b.Condition,
        Course = b.Course,
        Note = b.Note,
        ConditionDetails = b.ConditionDetails,
        Edition = b.Edition,
        Location = b.Location,
        SellerName = b.SellerName,
        IsMine = userId != null && b.SellerId == userId,
        IsSold = isSold
    };

    // GET api/books
    [HttpGet]
    public async Task<ActionResult<List<BookResponseDto>>> GetAll()
    {
        var userId = CurrentUserId;

        var soldBookIds = await _db.PurchaseRequests
            .AsNoTracking()
            .Where(r => r.Status == "Accepted")
            .Select(r => r.BookId)
            .Distinct()
            .ToListAsync();

        var soldIds = soldBookIds.ToHashSet();

        var books = await _db.Books
            .AsNoTracking()
            .OrderByDescending(b => b.Id)
            .ToListAsync();

        return books
            .Select(b => ToResponse(b, userId, soldIds.Contains(b.Id)))
            .ToList();
    }

    // GET api/books/2
    [HttpGet("{id}")]
    public async Task<ActionResult<BookResponseDto>> GetById(int id)
    {
        var book = await _db.Books
            .AsNoTracking()
            .FirstOrDefaultAsync(b => b.Id == id);

        if (book == null)
            return NotFound();

        var isSold = await _db.PurchaseRequests
            .AnyAsync(r => r.BookId == id && r.Status == "Accepted");

        return ToResponse(book, CurrentUserId, isSold);
    }

    // POST api/books
    [Authorize]
    [HttpPost]
    public async Task<ActionResult<BookResponseDto>> Create(BookDto dto)
    {
        var book = new Book
        {
            Title = dto.Title.Trim(),
            Price = dto.Price,
            Subject = dto.Subject,
            Condition = dto.Condition,
            Course = dto.Course.Trim(),
            Note = dto.Note.Trim(),
            ConditionDetails = dto.ConditionDetails.Trim(),
            Edition = string.IsNullOrWhiteSpace(dto.Edition)
                ? "Student listing"
                : dto.Edition.Trim(),
            Location = string.IsNullOrWhiteSpace(dto.Location)
                ? "Arrange on campus"
                : dto.Location.Trim(),
            SellerName = CurrentUserName,
            SellerId = CurrentUserId
        };

        _db.Books.Add(book);
        await _db.SaveChangesAsync();

        return CreatedAtAction(
            nameof(GetById),
            new { id = book.Id },
            ToResponse(book, CurrentUserId));
    }

    // PUT api/books/2
    [Authorize]
    [HttpPut("{id}")]
    public async Task<IActionResult> Update(int id, BookDto dto)
    {
        var book = await _db.Books.FindAsync(id);

        if (book == null)
            return NotFound();

        if (book.SellerId != CurrentUserId)
            return Forbid();

        var isSold = await _db.PurchaseRequests
            .AnyAsync(r => r.BookId == id && r.Status == "Accepted");

        if (isSold)
            return BadRequest(new { message = "Sold books cannot be edited." });

        book.Title = dto.Title.Trim();
        book.Price = dto.Price;
        book.Subject = dto.Subject;
        book.Condition = dto.Condition;
        book.Course = dto.Course.Trim();
        book.Note = dto.Note.Trim();
        book.ConditionDetails = dto.ConditionDetails.Trim();

        if (!string.IsNullOrWhiteSpace(dto.Edition))
            book.Edition = dto.Edition.Trim();

        if (!string.IsNullOrWhiteSpace(dto.Location))
            book.Location = dto.Location.Trim();

        await _db.SaveChangesAsync();

        return NoContent();
    }

    // DELETE api/books/2
    [Authorize]
    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var book = await _db.Books.FindAsync(id);

        if (book == null)
            return NotFound();

        if (book.SellerId != CurrentUserId)
            return Forbid();

        var isSold = await _db.PurchaseRequests
            .AnyAsync(r => r.BookId == id && r.Status == "Accepted");

        if (isSold)
            return BadRequest(new { message = "Sold books cannot be deleted." });

        _db.Books.Remove(book);
        await _db.SaveChangesAsync();

        return NoContent();
    }
}
