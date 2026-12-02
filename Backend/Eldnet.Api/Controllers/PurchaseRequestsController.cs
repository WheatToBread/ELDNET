
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using Eldnet.Api.Data;
using Eldnet.Api.DTOs;
using Eldnet.Api.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Eldnet.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class PurchaseRequestsController : ControllerBase
{
    private readonly ApplicationDbContext _db;

    public PurchaseRequestsController(ApplicationDbContext db)
    {
        _db = db;
    }

    private string? CurrentUserId =>
        User.FindFirstValue(ClaimTypes.NameIdentifier)
        ?? User.FindFirst(JwtRegisteredClaimNames.Sub)?.Value;

    private string CurrentUserName =>
        User.FindFirst("name")?.Value
        ?? User.Identity?.Name
        ?? "Student";

    // POST api/purchaserequests/5
    // Buyer sends a request for book 5.
    [HttpPost("{bookId:int}")]
    public async Task<IActionResult> Create(int bookId, PurchaseRequestDto dto)
    {
        var userId = CurrentUserId;

        if (string.IsNullOrWhiteSpace(userId))
            return Unauthorized();

        var book = await _db.Books.FindAsync(bookId);

        if (book == null)
            return NotFound(new { message = "Book not found." });

        if (string.IsNullOrWhiteSpace(book.SellerId))
            return BadRequest(new { message = "This book has no active seller." });

        if (book.SellerId == userId)
            return BadRequest(new { message = "You cannot request your own book." });

        var alreadySold = await _db.PurchaseRequests
            .AnyAsync(r => r.BookId == bookId && r.Status == "Accepted");

        if (alreadySold)
            return Conflict(new { message = "This book has already been sold." });

        var alreadyRequested = await _db.PurchaseRequests
            .AnyAsync(r =>
                r.BookId == bookId &&
                r.BuyerId == userId &&
                r.Status == "Pending");

        if (alreadyRequested)
            return Conflict(new { message = "You already have a pending request for this book." });

        var request = new PurchaseRequest
        {
            BookId = book.Id,
            BuyerId = userId,
            BuyerName = CurrentUserName,
            SellerId = book.SellerId,
            Message = (dto.Message ?? string.Empty).Trim(),
            Status = "Pending",
            CreatedAt = DateTime.UtcNow
        };

        _db.PurchaseRequests.Add(request);
        await _db.SaveChangesAsync();

        return Ok(new
        {
            message = "Purchase request sent!",
            request.Id,
            request.BookId,
            request.BuyerName,
            request.Message,
            request.Status,
            request.CreatedAt
        });
    }

    // GET api/purchaserequests/received
    // Seller views requests for their books.
    [HttpGet("received")]
    public async Task<IActionResult> GetReceived()
    {
        var userId = CurrentUserId;

        var requests = await _db.PurchaseRequests
            .AsNoTracking()
            .Include(r => r.Book)
            .Where(r => r.SellerId == userId)
            .OrderByDescending(r => r.CreatedAt)
            .Select(r => new
            {
                r.Id,
                r.BookId,
                BookTitle = r.Book != null ? r.Book.Title : "Deleted book",
                r.BuyerId,
                r.BuyerName,
                r.Message,
                r.Status,
                r.CreatedAt
            })
            .ToListAsync();

        return Ok(requests);
    }

    // GET api/purchaserequests/mine
    // Buyer views their own requests.
    [HttpGet("mine")]
    public async Task<IActionResult> GetMine()
    {
        var userId = CurrentUserId;

        var requests = await _db.PurchaseRequests
            .AsNoTracking()
            .Include(r => r.Book)
            .Where(r => r.BuyerId == userId)
            .OrderByDescending(r => r.CreatedAt)
            .Select(r => new
            {
                r.Id,
                r.BookId,
                BookTitle = r.Book != null ? r.Book.Title : "Deleted book",
                r.SellerId,
                SellerName = r.Book != null ? r.Book.SellerName : "Seller",
                r.Message,
                r.Status,
                r.CreatedAt
            })
            .ToListAsync();

        return Ok(requests);
    }

    // PUT api/purchaserequests/5/accept
    // Only the seller can accept.
    [HttpPut("{id:int}/accept")]
    public async Task<IActionResult> Accept(int id)
    {
        var userId = CurrentUserId;

        await using var transaction = await _db.Database.BeginTransactionAsync();

        var request = await _db.PurchaseRequests
            .Include(r => r.Book)
            .FirstOrDefaultAsync(r => r.Id == id);

        if (request == null)
            return NotFound(new { message = "Purchase request not found." });

        if (request.SellerId != userId)
            return Forbid();

        if (request.Status != "Pending")
            return BadRequest(new { message = "This request is no longer pending." });

        var alreadySold = await _db.PurchaseRequests
            .AnyAsync(r =>
                r.BookId == request.BookId &&
                r.Status == "Accepted");

        if (alreadySold)
            return Conflict(new { message = "This book has already been sold." });

        request.Status = "Accepted";

        // Decline all other pending requests for this book.
        var otherRequests = await _db.PurchaseRequests
            .Where(r =>
                r.BookId == request.BookId &&
                r.Id != request.Id &&
                r.Status == "Pending")
            .ToListAsync();

        foreach (var other in otherRequests)
        {
            other.Status = "Declined";
        }

        await _db.SaveChangesAsync();
        await transaction.CommitAsync();

        return Ok(new { message = "Request accepted. The book is now sold." });
    }

    // PUT api/purchaserequests/5/decline
    // Only the seller can decline.
    [HttpPut("{id:int}/decline")]
    public async Task<IActionResult> Decline(int id)
    {
        var request = await _db.PurchaseRequests
            .FirstOrDefaultAsync(r => r.Id == id);

        if (request == null)
            return NotFound(new { message = "Purchase request not found." });

        if (request.SellerId != CurrentUserId)
            return Forbid();

        if (request.Status != "Pending")
            return BadRequest(new { message = "This request is no longer pending." });

        request.Status = "Declined";

        await _db.SaveChangesAsync();

        return Ok(new { message = "Purchase request declined." });
    }
}
