using BlogPostManager.Api.Data;
using Microsoft.EntityFrameworkCore;
using BlogPostManager.Api.Interfaces;
using BlogPostManager.Api.Services;
using BlogPostManager.Api.Middleware;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();
builder.Services.AddOpenApi();

var connectionString = builder.Configuration
    .GetConnectionString("DefaultConnection")
    ?? throw new InvalidOperationException(
        "Database connection string is not configured.");

builder.Services.AddDbContext<BlogPostDbContext>(options =>
    options.UseNpgsql(connectionString));
builder.Services.AddScoped<IBlogPostService, BlogPostService>();
builder.Services.AddExceptionHandler<GlobalExceptionHandler>();
builder.Services.AddProblemDetails();

var app = builder.Build();

app.UseExceptionHandler();
app.UseStatusCodePages();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.UseHttpsRedirection();

app.MapControllers();

app.Run();
