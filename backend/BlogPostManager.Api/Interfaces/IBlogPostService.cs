
using BlogPostManager.Api.DTOs;

namespace BlogPostManager.Api.Interfaces;

public interface IBlogPostService
{
    Task<IReadOnlyList<BlogPostResponse>> GetAllAsync(
        CancellationToken cancellationToken = default);

    Task<BlogPostResponse?> GetByIdAsync(
        Guid id,
        CancellationToken cancellationToken = default);

    Task<BlogPostResponse> CreateAsync(
        CreateBlogPostRequest request,
        CancellationToken cancellationToken = default);

    Task<BlogPostResponse?> UpdateAsync(
        Guid id,
        UpdateBlogPostRequest request,
        CancellationToken cancellationToken = default);

    Task<bool> DeleteAsync(
        Guid id,
        CancellationToken cancellationToken = default);
}