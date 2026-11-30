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

        protected override void OnModelCreating(ModelBuilder builder)
{
    base.OnModelCreating(builder); // required for Identity tables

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

        // If the seller's account is deleted, the book stays (SellerId becomes null).
        e.HasOne<ApplicationUser>()
         .WithMany()
         .HasForeignKey(b => b.SellerId)
         .OnDelete(DeleteBehavior.SetNull);
    });
}
    }
}
