using System.Text.Json;
using Microsoft.OpenApi.Models;
using PeakyBiller.Api.Repositories.Interfaces;
using PeakyBiller.Api.Repositories.MockJson;

var builder = WebApplication.CreateBuilder(args);

// Controllers + consistent JSON serialization
builder.Services
    .AddControllers()
    .AddJsonOptions(options =>
    {
        options.JsonSerializerOptions.PropertyNamingPolicy = JsonNamingPolicy.SnakeCaseLower;
        options.JsonSerializerOptions.PropertyNameCaseInsensitive = true;
    });

// Swagger / OpenAPI
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(options =>
{
    options.SwaggerDoc("v1", new OpenApiInfo
    {
        Title = "PeakyBiller API",
        Version = "v1",
        Description = "Multi-tenant offline-first billing API using the 3-DB Repository architecture (db_common, db_billing, db_reports)."
    });
});

// CORS for apps/landing (4321), apps/app (5173), apps/admin (5174/5175)
var configuredOrigins = builder.Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>()
    ?? new[]
    {
        "http://localhost:4321",
        "http://localhost:5173",
        "http://localhost:5174",
        "http://localhost:5175"
    };

builder.Services.AddCors(options =>
{
    options.AddPolicy("PeakyBillerCors", policy =>
    {
        policy.WithOrigins(configuredOrigins)
              .AllowAnyHeader()
              .AllowAnyMethod();
    });
});

// ============================================================================
// 3-DB Repository Dependency Injection
// Active provider: MockJson (thread-safe JSON files in Data/mock/*.json)
//
// To swap to production PostgreSQL / ClickHouse, replace each line below with
// its corresponding Repositories/Database implementation:
//   builder.Services.AddScoped<ICommonRepository, PostgresCommonRepository>();
//   builder.Services.AddScoped<IBillingRepository, PostgresBillingRepository>();
//   builder.Services.AddScoped<IReportsRepository, ReportsDatabaseRepository>();
// ============================================================================
builder.Services.AddSingleton<JsonFileStore>();
builder.Services.AddScoped<ICommonRepository, MockCommonRepository>();
builder.Services.AddScoped<IBillingRepository, MockBillingRepository>();
builder.Services.AddScoped<IReportsRepository, MockReportsRepository>();

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();
app.UseCors("PeakyBillerCors");
app.UseAuthorization();
app.MapControllers();

app.Run();
