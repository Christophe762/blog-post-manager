using BlogPostManager.Api.DTOs;
using BlogPostManager.Api.Interfaces;
using Microsoft.AspNetCore.Mvc;

namespace BlogPostManager.Api.Controllers;

[ApiController]
[Route("api/blogposts")]
public sealed class BlogPostsController : ControllerBase
{
    private readonly IBlogPostService _blogPostService;

    public BlogPostsController(IBlogPostService blogPostService)
    {
        _blogPostService = blogPostService;
    }

    [HttpGet]
    public async Task<ActionResult<IReadOnlyList<BlogPostResponse>>> GetAll(
        CancellationToken cancellationToken)
    {
        var posts = await _blogPostService.GetAllAsync(cancellationToken);

        return Ok(posts);
    }

    [HttpGet("{id:guid}")]
    public async Task<ActionResult<BlogPostResponse>> GetById(
        Guid id,
        CancellationToken cancellationToken)
    {
        var post = await _blogPostService.GetByIdAsync(
            id, cancellationToken);

        if (post is null)
        {
            return NotFound();
        }

        return Ok(post);
    }

    [HttpPost]
    public async Task<ActionResult<BlogPostResponse>> Create(
        CreateBlogPostRequest request,
        CancellationToken cancellationToken)
    {
        var post = await _blogPostService.CreateAsync(
            request, cancellationToken);

        return CreatedAtAction(
            nameof(GetById),
            new { id = post.Id },
            post);
    }

    [HttpPut("{id:guid}")]
    public async Task<ActionResult<BlogPostResponse>> Update(
        Guid id,
        UpdateBlogPostRequest request,
        CancellationToken cancellationToken)
    {
        var post = await _blogPostService.UpdateAsync(
            id, request, cancellationToken);

        if (post is null)
        {
            return NotFound();
        }

        return Ok(post);
    }

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(
        Guid id,
        CancellationToken cancellationToken)
    {
        var deleted = await _blogPostService.DeleteAsync(
            id, cancellationToken);

        if (!deleted)
        {
            return NotFound();
        }

        return NoContent();
    }
}