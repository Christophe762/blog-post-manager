using BlogPostManager.Api.Data;
using BlogPostManager.Api.DTOs;
using BlogPostManager.Api.Interfaces;
using BlogPostManager.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace BlogPostManager.Api.Services;

public sealed class BlogPostService : IBlogPostService
{
    private readonly BlogPostDbContext _context;
    private readonly ILogger<BlogPostService> _logger;

    public BlogPostService(
        BlogPostDbContext context,
        ILogger<BlogPostService> logger)
    {
        _context = context;
        _logger = logger;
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
            Title = request.Title,
            Content = request.Content,
            Author = request.Author,
            CreatedAt = DateTimeOffset.UtcNow
        };

        _context.BlogPosts.Add(post);

        await _context.SaveChangesAsync(cancellationToken);

        _logger.LogInformation(
    "Blog post {BlogPostId} created successfully",
    post.Id);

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

        post.Title = request.Title;
        post.Content = request.Content;
        post.Author = request.Author;
        post.UpdatedAt = DateTimeOffset.UtcNow;

        await _context.SaveChangesAsync(cancellationToken);

        _logger.LogInformation(
    "Blog post {BlogPostId} updated successfully",
    post.Id);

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

        _logger.LogInformation(
    "Blog post {BlogPostId} deleted successfully",
    post.Id);
    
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