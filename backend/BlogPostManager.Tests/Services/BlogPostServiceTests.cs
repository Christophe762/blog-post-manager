using BlogPostManager.Api.DTOs;
using BlogPostManager.Api.Services;
using BlogPostManager.Tests.Fixtures;
using Microsoft.Extensions.Logging.Abstractions;
using BlogPostManager.Api.Data;
using BlogPostManager.Api.Models;
using Microsoft.EntityFrameworkCore;
using Xunit;

namespace BlogPostManager.Tests.Services;

public sealed class BlogPostServiceTests
    : IClassFixture<PostgreSqlFixture>, IAsyncLifetime
{
    private readonly PostgreSqlFixture _fixture;

    public BlogPostServiceTests(PostgreSqlFixture fixture)
    {
        _fixture = fixture;
    }

    public Task InitializeAsync()
    {
        return _fixture.ResetDatabaseAsync();
    }

    public Task DisposeAsync()
    {
        return Task.CompletedTask;
    }

    [Fact]
    public async Task CreateAsync_PersistsBlogPost()
    {
        // Arrange
        await using var context = _fixture.CreateDbContext();

        var service = new BlogPostService(
            context,
            NullLogger<BlogPostService>.Instance);

        var request = new CreateBlogPostRequest
        {
            Title = "Integration test post",
            Content = "Testing PostgreSQL persistence.",
            Author = "Christophe"
        };

        // Act
        var result = await service.CreateAsync(request);

        // Assert
        Assert.NotEqual(Guid.Empty, result.Id);
        Assert.Equal(request.Title, result.Title);
        Assert.Equal(request.Content, result.Content);
        Assert.Equal(request.Author, result.Author);
        Assert.NotEqual(default(DateTimeOffset), result.CreatedAt);
        Assert.Null(result.UpdatedAt);

        await using var verificationContext =
            _fixture.CreateDbContext();

        var persistedPost = await verificationContext
            .BlogPosts.FindAsync(result.Id);

        Assert.NotNull(persistedPost);
        Assert.Equal(request.Title, persistedPost.Title);
        Assert.Equal(request.Content, persistedPost.Content);
        Assert.Equal(request.Author, persistedPost.Author);
    }

    [Fact]
    public async Task GetAllAsync_ReturnsPostsNewestFirst()
    {
        await using var context = _fixture.CreateDbContext();

        var olderPost = new BlogPost
        {
            Id = Guid.NewGuid(),
            Title = "Older post",
            Content = "Older content",
            Author = "Christophe",
            CreatedAt = DateTimeOffset.UtcNow.AddDays(-1)
        };

        var newerPost = new BlogPost
        {
            Id = Guid.NewGuid(),
            Title = "Newer post",
            Content = "Newer content",
            Author = "Christophe",
            CreatedAt = DateTimeOffset.UtcNow
        };

        context.BlogPosts.AddRange(olderPost, newerPost);
        await context.SaveChangesAsync();

        var service = CreateService(context);

        var results = await service.GetAllAsync();

        Assert.Equal(2, results.Count);
        Assert.Equal(newerPost.Id, results[0].Id);
        Assert.Equal(olderPost.Id, results[1].Id);
    }

    [Fact]
    public async Task GetAllAsync_WhenEmpty_ReturnsEmptyList()
    {
        await using var context = _fixture.CreateDbContext();

        var service = CreateService(context);

        var results = await service.GetAllAsync();

        Assert.Empty(results);
    }

    [Fact]
    public async Task GetByIdAsync_WhenPostExists_ReturnsPost()
    {
        await using var context = _fixture.CreateDbContext();

        var service = CreateService(context);
        var created = await service.CreateAsync(CreateRequest());

        var result = await service.GetByIdAsync(created.Id);

        Assert.NotNull(result);
        Assert.Equal(created.Id, result.Id);
        Assert.Equal(created.Title, result.Title);
        Assert.Equal(created.Content, result.Content);
        Assert.Equal(created.Author, result.Author);
    }

    [Fact]
    public async Task GetByIdAsync_WhenPostDoesNotExist_ReturnsNull()
    {
        await using var context = _fixture.CreateDbContext();

        var service = CreateService(context);

        var result = await service.GetByIdAsync(Guid.NewGuid());

        Assert.Null(result);
    }

    [Fact]
    public async Task UpdateAsync_PersistsChanges()
    {
        await using var context = _fixture.CreateDbContext();

        var service = CreateService(context);
        var created = await service.CreateAsync(CreateRequest());

        // Reload the stored timestamp to account for
        // PostgreSQL's timestamp precision.
        await context.Entry(
            await context.BlogPosts.FindAsync(created.Id)
            ?? throw new InvalidOperationException("Post not found"))
            .ReloadAsync();

        var original = await service.GetByIdAsync(created.Id);
        Assert.NotNull(original);

        var request = new UpdateBlogPostRequest
        {
            Title = "Updated blog post",
            Content = "Updated content",
            Author = "Updated author"
        };

        var result = await service.UpdateAsync(
            created.Id, request);

        Assert.NotNull(result);
        Assert.Equal(created.Id, result.Id);
        Assert.Equal(request.Title, result.Title);
        Assert.Equal(request.Content, result.Content);
        Assert.Equal(request.Author, result.Author);
        Assert.Equal(original.CreatedAt, result.CreatedAt);
        Assert.NotNull(result.UpdatedAt);
        Assert.True(result.UpdatedAt >= original.CreatedAt);

        await using var verificationContext =
            _fixture.CreateDbContext();

        var persisted = await verificationContext
            .BlogPosts.FindAsync(created.Id);

        Assert.NotNull(persisted);
        Assert.Equal(request.Title, persisted.Title);
        Assert.Equal(request.Content, persisted.Content);
        Assert.Equal(request.Author, persisted.Author);
        Assert.Equal(original.CreatedAt, persisted.CreatedAt);
        Assert.NotNull(persisted.UpdatedAt);
    }

    [Fact]
    public async Task UpdateAsync_WhenPostDoesNotExist_ReturnsNull()
    {
        await using var context = _fixture.CreateDbContext();

        var service = CreateService(context);

        var request = new UpdateBlogPostRequest
        {
            Title = "Updated title",
            Content = "Updated content",
            Author = "Christophe"
        };

        var result = await service.UpdateAsync(
            Guid.NewGuid(), request);

        Assert.Null(result);
    }

    [Fact]
    public async Task DeleteAsync_RemovesPostFromDatabase()
    {
        await using var context = _fixture.CreateDbContext();

        var service = CreateService(context);
        var created = await service.CreateAsync(CreateRequest());

        var result = await service.DeleteAsync(created.Id);

        Assert.True(result);

        await using var verificationContext =
            _fixture.CreateDbContext();

        var persisted = await verificationContext
            .BlogPosts.FindAsync(created.Id);

        Assert.Null(persisted);
    }

    [Fact]
    public async Task DeleteAsync_WhenPostDoesNotExist_ReturnsFalse()
    {
        await using var context = _fixture.CreateDbContext();

        var service = CreateService(context);

        var result = await service.DeleteAsync(Guid.NewGuid());

        Assert.False(result);
    }

    private static BlogPostService CreateService(
    BlogPostDbContext context)
    {
        return new BlogPostService(
            context,
            NullLogger<BlogPostService>.Instance);
    }

    private static CreateBlogPostRequest CreateRequest(
        string title = "Sample blog post")
    {
        return new CreateBlogPostRequest
        {
            Title = title,
            Content = "Sample blog content.",
            Author = "Christophe"
        };
    }
}