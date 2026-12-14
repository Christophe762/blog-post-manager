using System.ComponentModel.DataAnnotations;

namespace BlogPostManager.Api.DTOs;

public sealed class UpdateBlogPostRequest
{
    
    private string _title = string.Empty;
    private string _content = string.Empty;
    private string _author = string.Empty;

    [Required]
    [StringLength(200, MinimumLength = 3)]
    public string Title
    {
        get => _title;
        set => _title = value?.Trim() ?? string.Empty;
    }

    [Required]
    [StringLength(20000, MinimumLength = 1)]
    public string Content
    {
        get => _content;
        set => _content = value?.Trim() ?? string.Empty;
    }

    [Required]
    [StringLength(100, MinimumLength = 2)]
    public string Author
    {
        get => _author;
        set => _author = value?.Trim() ?? string.Empty;
    }
}
