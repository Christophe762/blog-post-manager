using BlogPostManager.Api.Controllers;
using BlogPostManager.Api.DTOs;
using BlogPostManager.Api.Interfaces;
using Microsoft.AspNetCore.Mvc;
using Moq;
using Xunit;

namespace BlogPostManager.Tests.Controllers;

public sealed class BlogPostsControllerTests
{
    private readonly Mock<IBlogPostService> _serviceMock;
    private readonly BlogPostsController _controller;

    public BlogPostsControllerTests()
    {
        _serviceMock = new Mock<IBlogPostService>();
        _controller = new BlogPostsController(_serviceMock.Object);
    }

    [Fact]
    public async Task GetAll_ReturnsOkWithPosts()
    {
        var posts = new List<BlogPostResponse>
        {
            CreateSamplePost()
        };

        _serviceMock
            .Setup(service => service.GetAllAsync(
                It.IsAny<CancellationToken>()))
            .ReturnsAsync(posts);

        var result = await _controller.GetAll(
            CancellationToken.None);

        var okResult = Assert.IsType<OkObjectResult>(
            result.Result);

        Assert.Same(posts, okResult.Value);
    }

    [Fact]
    public async Task GetAll_WhenEmpty_ReturnsOkWithEmptyList()
    {
        var posts = new List<BlogPostResponse>();

        _serviceMock
            .Setup(service => service.GetAllAsync(
                It.IsAny<CancellationToken>()))
            .ReturnsAsync(posts);

        var result = await _controller.GetAll(
            CancellationToken.None);

        var okResult = Assert.IsType<OkObjectResult>(
            result.Result);

        Assert.Empty(
            Assert.IsAssignableFrom<
                IReadOnlyList<BlogPostResponse>>(okResult.Value));
    }

    [Fact]
    public async Task GetById_WhenPostExists_ReturnsOk()
    {
        var post = CreateSamplePost();

        _serviceMock
            .Setup(service => service.GetByIdAsync(
                post.Id, It.IsAny<CancellationToken>()))
            .ReturnsAsync(post);

        var result = await _controller.GetById(
            post.Id, CancellationToken.None);

        var okResult = Assert.IsType<OkObjectResult>(
            result.Result);

        Assert.Same(post, okResult.Value);
    }

    [Fact]
    public async Task GetById_WhenPostDoesNotExist_ReturnsNotFound()
    {
        var id = Guid.NewGuid();

        _serviceMock
            .Setup(service => service.GetByIdAsync(
                id, It.IsAny<CancellationToken>()))
            .ReturnsAsync((BlogPostResponse?)null);

        var result = await _controller.GetById(
            id, CancellationToken.None);

        Assert.IsType<NotFoundResult>(result.Result);
    }

    [Fact]
    public async Task Create_ReturnsCreatedAtAction()
    {
        var post = CreateSamplePost();

        var request = new CreateBlogPostRequest
        {
            Title = post.Title,
            Content = post.Content,
            Author = post.Author
        };

        _serviceMock
            .Setup(service => service.CreateAsync(
                request, It.IsAny<CancellationToken>()))
            .ReturnsAsync(post);

        var result = await _controller.Create(
            request, CancellationToken.None);

        var createdResult =
            Assert.IsType<CreatedAtActionResult>(result.Result);

        Assert.Equal(201, createdResult.StatusCode);
        Assert.Equal(
            nameof(BlogPostsController.GetById),
            createdResult.ActionName);

        Assert.Equal(post.Id, createdResult.RouteValues!["id"]);
        Assert.Same(post, createdResult.Value);

        _serviceMock.Verify(
            service => service.CreateAsync(
                request, It.IsAny<CancellationToken>()),
            Times.Once);
    }

    [Fact]
    public async Task Update_WhenPostExists_ReturnsOk()
    {
        var post = CreateSamplePost();

        var request = new UpdateBlogPostRequest
        {
            Title = post.Title,
            Content = post.Content,
            Author = post.Author
        };

        _serviceMock
            .Setup(service => service.UpdateAsync(
                post.Id, request, It.IsAny<CancellationToken>()))
            .ReturnsAsync(post);

        var result = await _controller.Update(
            post.Id, request, CancellationToken.None);

        var okResult = Assert.IsType<OkObjectResult>(
            result.Result);

        Assert.Same(post, okResult.Value);
    }

    [Fact]
    public async Task Update_WhenPostDoesNotExist_ReturnsNotFound()
    {
        var id = Guid.NewGuid();

        var request = new UpdateBlogPostRequest
        {
            Title = "Updated title",
            Content = "Updated content",
            Author = "Christophe"
        };

        _serviceMock
            .Setup(service => service.UpdateAsync(
                id, request, It.IsAny<CancellationToken>()))
            .ReturnsAsync((BlogPostResponse?)null);

        var result = await _controller.Update(
            id, request, CancellationToken.None);

        Assert.IsType<NotFoundResult>(result.Result);
    }

    [Fact]
    public async Task Delete_WhenPostExists_ReturnsNoContent()
    {
        var id = Guid.NewGuid();

        _serviceMock
            .Setup(service => service.DeleteAsync(
                id, It.IsAny<CancellationToken>()))
            .ReturnsAsync(true);

        var result = await _controller.Delete(
            id, CancellationToken.None);

        Assert.IsType<NoContentResult>(result);
    }

    [Fact]
    public async Task Delete_WhenPostDoesNotExist_ReturnsNotFound()
    {
        var id = Guid.NewGuid();

        _serviceMock
            .Setup(service => service.DeleteAsync(
                id, It.IsAny<CancellationToken>()))
            .ReturnsAsync(false);

        var result = await _controller.Delete(
            id, CancellationToken.None);

        Assert.IsType<NotFoundResult>(result);
    }

    private static BlogPostResponse CreateSamplePost()
    {
        return new BlogPostResponse
        {
            Id = Guid.NewGuid(),
            Title = "Sample blog post",
            Content = "Sample content",
            Author = "Christophe",
            CreatedAt = DateTimeOffset.UtcNow
        };
    }
}