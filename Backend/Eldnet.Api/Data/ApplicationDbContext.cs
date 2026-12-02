
using Eldnet.Api.Models;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;

namespace Eldnet.Api.Data
{
    public class ApplicationDbContext : IdentityDbContext<ApplicationUser>
    {
        public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options)
            : base(options) { }

        public DbSet<Book> Books => Set<Book>();
        public DbSet<PurchaseRequest> PurchaseRequests => Set<PurchaseRequest>();

        protected override void OnModelCreating(ModelBuilder builder)
        {
            base.OnModelCreating(builder);

            builder.Entity<Book>(e =>
            {
                e.Property(b => b.Title).IsRequired().HasMaxLength(200);
                e.Property(b => b.Subject).HasMaxLength(50);
                e.Property(b => b.Condition).HasMaxLength(50);
                e.Property(b => b.Course).HasMaxLength(24);
                e.Property(b => b.Note).HasMaxLength(200);
                e.Property(b => b.ConditionDetails).HasMaxLength(200);
                e.Property(b => b.Edition).HasMaxLength(100);
                e.Property(b => b.Location).HasMaxLength(100);

                e.HasOne<ApplicationUser>()
                    .WithMany()
                    .HasForeignKey(b => b.SellerId)
                    .OnDelete(DeleteBehavior.SetNull);
            });

            builder.Entity<PurchaseRequest>(e =>
            {
                e.Property(p => p.BuyerId).IsRequired();
                e.Property(p => p.BuyerName).IsRequired().HasMaxLength(100);
                e.Property(p => p.SellerId).IsRequired();
                e.Property(p => p.Message).HasMaxLength(500);
                e.Property(p => p.Status).IsRequired().HasMaxLength(20);

                e.HasOne(p => p.Book)
                    .WithMany()
                    .HasForeignKey(p => p.BookId)
                    .OnDelete(DeleteBehavior.Cascade);

                e.HasIndex(p => new { p.BookId, p.Status });
                e.HasIndex(p => p.BuyerId);
                e.HasIndex(p => p.SellerId);
            });
        }
    }
}
