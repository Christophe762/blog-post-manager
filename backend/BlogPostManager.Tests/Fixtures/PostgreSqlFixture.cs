using BlogPostManager.Api.Data;
using Microsoft.EntityFrameworkCore;
using Testcontainers.PostgreSql;
using Xunit;

namespace BlogPostManager.Tests.Fixtures;

public sealed class PostgreSqlFixture : IAsyncLifetime
{
    private readonly PostgreSqlContainer _container =
        new PostgreSqlBuilder("postgres:18-alpine")
            .WithDatabase("blogpostmanager_test")
            .WithUsername("testuser")
            .WithPassword("testpassword")
            .Build();

    public async Task InitializeAsync()
    {
        await _container.StartAsync();

        await using var context = CreateDbContext();

        await context.Database.MigrateAsync();
    }

    public BlogPostDbContext CreateDbContext()
    {
        var options =
            new DbContextOptionsBuilder<BlogPostDbContext>()
                .UseNpgsql(_container.GetConnectionString())
                .Options;

        return new BlogPostDbContext(options);
    }

    public async Task DisposeAsync()
    {
        await _container.DisposeAsync();
    }

    public async Task ResetDatabaseAsync()
{
    await using var context = CreateDbContext();

    await context.BlogPosts.ExecuteDeleteAsync();
}
}