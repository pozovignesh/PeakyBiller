// ============================================================================
// 3-DB Production Database Swap Guide (db_common, db_billing, db_reports)
// ============================================================================
//
// PeakyBiller separates persistence into three logical databases so each
// workload can scale independently:
//
//   1. db_common  -> PostgreSQL (Tenants, Plans, Global/Tenant Tax Rules)
//      Packages:  Npgsql.EntityFrameworkCore.PostgreSQL (or Dapper + Npgsql)
//      Swap DI in Program.cs:
//        builder.Services.AddScoped<ICommonRepository, PostgresCommonRepository>();
//
//   2. db_billing -> PostgreSQL with Row-Level Security (tenant_id)
//                    (Products, Stock Ledger, Immutable Invoices)
//      Packages:  Npgsql.EntityFrameworkCore.PostgreSQL + Dapper
//      Swap DI in Program.cs:
//        builder.Services.AddScoped<IBillingRepository, PostgresBillingRepository>();
//
//   3. db_reports -> PostgreSQL Read Replica or ClickHouse OLAP
//                    (Pre-aggregated Revenue, Daily Sales, Tax Breakdowns)
//      Packages:  ClickHouse.Client (or Dapper + Npgsql)
//      Swap DI in Program.cs:
//        builder.Services.AddScoped<IReportsRepository, ReportsDatabaseRepository>();
//
// Example Dapper / Npgsql implementation pattern:
//
// public sealed class PostgresCommonRepository : ICommonRepository
// {
//     private readonly string _connectionString;
//     public PostgresCommonRepository(IConfiguration configuration)
//     {
//         _connectionString = configuration.GetConnectionString("DbCommon")
//             ?? throw new InvalidOperationException("Missing ConnectionStrings:DbCommon");
//     }
//
//     public async Task<IReadOnlyList<Tenant>> GetTenantsAsync(CancellationToken ct = default)
//     {
//         await using var conn = new NpgsqlConnection(_connectionString);
//         var rows = await conn.QueryAsync<Tenant>(
//             new CommandDefinition("SELECT * FROM tenants ORDER BY created_at DESC", cancellationToken: ct));
//         return rows.AsList();
//     }
//     // ... implement remaining ICommonRepository methods
// }
//
// Note: All monetary columns in SQL should use BIGINT (minor units, e.g. paise/cents),
//       with ISO 4217 currency_code CHAR(3) and timestamptz in UTC.
// ============================================================================

namespace PeakyBiller.Api.Repositories.Database;

/// <summary>
/// Marker class for the 3-DB PostgreSQL / ClickHouse repository namespace.
/// See file comments above for the 1-line DI swap instructions in Program.cs.
/// </summary>
public static class DatabaseRepositoriesGuide
{
    public const string CommonConnectionKey = "DbCommon";
    public const string BillingConnectionKey = "DbBilling";
    public const string ReportsConnectionKey = "DbReports";
}
