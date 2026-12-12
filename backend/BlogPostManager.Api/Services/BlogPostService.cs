using BlogPostManager.Api.Data;
using BlogPostManager.Api.DTOs;
using BlogPostManager.Api.Interfaces;
using BlogPostManager.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace BlogPostManager.Api.Services;

public sealed class BlogPostService : IBlogPostService
{
    private readonly BlogPostDbContext _context;

    public BlogPostService(BlogPostDbContext context)
    {
        _context = context;
    }

    public async Task<IReadOnlyList<BlogPostResponse>> GetAllAsync(
        CancellationToken cancellationToken = default)
    {
        var posts = await _context.BlogPosts
            .AsNoTracking()
            .OrderByDescending(post => post.CreatedAt)
            .ToListAsync(cancellationToken);

        return posts.Select(MapToResponse).ToList();
    }

    public async Task<BlogPostResponse?> GetByIdAsync(
        Guid id,
        CancellationToken cancellationToken = default)
    {
        var post = await _context.BlogPosts
            .AsNoTracking()
            .FirstOrDefaultAsync(
                post => post.Id == id,
                cancellationToken);

        return post is null ? null : MapToResponse(post);
    }

    public async Task<BlogPostResponse> CreateAsync(
        CreateBlogPostRequest request,
        CancellationToken cancellationToken = default)
    {
        var post = new BlogPost
        {
            Id = Guid.NewGuid(),
            Title = request.Title.Trim(),
            Content = request.Content.Trim(),
            Author = request.Author.Trim(),
            CreatedAt = DateTimeOffset.UtcNow
        };

        _context.BlogPosts.Add(post);

        await _context.SaveChangesAsync(cancellationToken);

        return MapToResponse(post);
    }

    public async Task<BlogPostResponse?> UpdateAsync(
        Guid id,
        UpdateBlogPostRequest request,
        CancellationToken cancellationToken = default)
    {
        var post = await _context.BlogPosts
            .FirstOrDefaultAsync(
                post => post.Id == id,
                cancellationToken);

        if (post is null)
        {
            return null;
        }

        post.Title = request.Title.Trim();
        post.Content = request.Content.Trim();
        post.Author = request.Author.Trim();
        post.UpdatedAt = DateTimeOffset.UtcNow;

        await _context.SaveChangesAsync(cancellationToken);

        return MapToResponse(post);
    }

    public async Task<bool> DeleteAsync(
        Guid id,
        CancellationToken cancellationToken = default)
    {
        var post = await _context.BlogPosts
            .FirstOrDefaultAsync(
                post => post.Id == id,
                cancellationToken);

        if (post is null)
        {
            return false;
        }

        _context.BlogPosts.Remove(post);

        await _context.SaveChangesAsync(cancellationToken);

        return true;
    }

    private static BlogPostResponse MapToResponse(BlogPost post)
    {
        return new BlogPostResponse
        {
            Id = post.Id,
            Title = post.Title,
            Content = post.Content,
            Author = post.Author,
            CreatedAt = post.CreatedAt,
            UpdatedAt = post.UpdatedAt
        };
    }
}