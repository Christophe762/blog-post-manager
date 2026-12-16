using BlogPostManager.Api.Data;
using BlogPostManager.Api.Interfaces;
using BlogPostManager.Api.Middleware;
using BlogPostManager.Api.Services;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();
builder.Services.AddOpenApi();

builder.Services.AddExceptionHandler<GlobalExceptionHandler>();
builder.Services.AddProblemDetails();

var connectionString =
    builder.Configuration.GetConnectionString("DefaultConnection")
    ?? throw new InvalidOperationException(
        "Database connection string is not configured.");

builder.Services.AddDbContext<BlogPostDbContext>(options =>
    options.UseNpgsql(connectionString));

builder.Services.AddScoped<IBlogPostService, BlogPostService>();

builder.Services.AddHealthChecks();

var app = builder.Build();

app.UseExceptionHandler();
app.UseStatusCodePages();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

if (app.Configuration.GetValue<bool>("Database:ApplyMigrations"))
{
    await using var scope = app.Services.CreateAsyncScope();

    var context = scope.ServiceProvider
        .GetRequiredService<BlogPostDbContext>();

    var logger = scope.ServiceProvider
        .GetRequiredService<ILogger<Program>>();

    logger.LogInformation("Applying database migrations");

    await context.Database.MigrateAsync();

    logger.LogInformation(
        "Database migrations applied successfully");
}

if (app.Configuration.GetValue<bool>("HttpsRedirection:Enabled", true))
{
    app.UseHttpsRedirection();
}

app.MapHealthChecks("/health");

app.MapControllers();

app.Run();