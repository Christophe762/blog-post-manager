
using BlogPostManager.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace BlogPostManager.Api.Data;

public sealed class BlogPostDbContext : DbContext
{
    public BlogPostDbContext(
        DbContextOptions<BlogPostDbContext> options)
        : base(options)
    {
    }

    public DbSet<BlogPost> BlogPosts => Set<BlogPost>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<BlogPost>(entity =>
        {
            entity.HasKey(p => p.Id);

            entity.Property(p => p.Title)
                .IsRequired()
                .HasMaxLength(200);

            entity.Property(p => p.Content)
                .IsRequired()
                .HasMaxLength(20000);

            entity.Property(p => p.Author)
                .IsRequired()
                .HasMaxLength(100);

            entity.Property(p => p.CreatedAt)
                .IsRequired();

            entity.HasIndex(p => p.CreatedAt);
        });
    }
}