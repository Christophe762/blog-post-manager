using System.ComponentModel.DataAnnotations;
using BlogPostManager.Api.DTOs;
using Xunit;

namespace BlogPostManager.Tests.DTOs;

public sealed class UpdateBlogPostRequestTests
{
    [Fact]
    public void ValidRequest_PassesValidation()
    {
        // Arrange
        var request = CreateValidRequest();

        // Act
        var results = Validate(request);

        // Assert
        Assert.Empty(results);
    }

    [Theory]
    [InlineData("")]
    [InlineData("   ")]
    [InlineData("AB")]
    [InlineData("  A  ")]
    public void InvalidTitle_FailsValidation(string title)
    {
        // Arrange
        var request = CreateValidRequest();
        request.Title = title;

        // Act
        var results = Validate(request);

        // Assert
        Assert.Contains(results, result =>
            result.MemberNames.Contains(nameof(request.Title)));
    }

    [Theory]
    [InlineData("")]
    [InlineData("   ")]
    public void InvalidContent_FailsValidation(string content)
    {
        var request = CreateValidRequest();
        request.Content = content;

        var results = Validate(request);

        Assert.Contains(results, result =>
            result.MemberNames.Contains(nameof(request.Content)));
    }

    [Theory]
    [InlineData("")]
    [InlineData("   ")]
    [InlineData("A")]
    public void InvalidAuthor_FailsValidation(string author)
    {
        var request = CreateValidRequest();
        request.Author = author;

        var results = Validate(request);

        Assert.Contains(results, result =>
            result.MemberNames.Contains(nameof(request.Author)));
    }

    [Theory]
    [InlineData(200, true)]
    [InlineData(201, false)]
    public void TitleLength_RespectsMaximumLength(
        int length, bool expectedValid)
    {
        var request = CreateValidRequest();
        request.Title = new string('A', length);

        var results = Validate(request);

        Assert.Equal(expectedValid, results.Count == 0);
    }

    [Theory]
    [InlineData(20000, true)]
    [InlineData(20001, false)]
    public void ContentLength_RespectsMaximumLength(
        int length, bool expectedValid)
    {
        var request = CreateValidRequest();
        request.Content = new string('A', length);

        var results = Validate(request);

        Assert.Equal(expectedValid, results.Count == 0);
    }

    [Theory]
    [InlineData(100, true)]
    [InlineData(101, false)]
    public void AuthorLength_RespectsMaximumLength(
        int length, bool expectedValid)
    {
        var request = CreateValidRequest();
        request.Author = new string('A', length);

        var results = Validate(request);

        Assert.Equal(expectedValid, results.Count == 0);
    }

    [Fact]
    public void Request_NormalizesWhitespace()
    {
        var request = new UpdateBlogPostRequest
        {
            Title = "  My Blog Post  ",
            Content = "  Some content  ",
            Author = "  Christophe  "
        };

        Assert.Equal("My Blog Post", request.Title);
        Assert.Equal("Some content", request.Content);
        Assert.Equal("Christophe", request.Author);
    }

    private static UpdateBlogPostRequest CreateValidRequest()
    {
        return new UpdateBlogPostRequest
        {
            Title = "My Blog Post",
            Content = "Some valid content.",
            Author = "Christophe"
        };
    }

    private static List<ValidationResult> Validate(
        UpdateBlogPostRequest request)
    {
        var results = new List<ValidationResult>();

        Validator.TryValidateObject(
            request,
            new ValidationContext(request),
            results,
            validateAllProperties: true);

        return results;
    }
}