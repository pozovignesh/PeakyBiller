# PeakyBiller Backend (.NET 8 ASP.NET Core Web API)

Production-structured .NET 8 Web API using a **3-DB Repository Architecture** (`db_common`, `db_billing`, `db_reports`) with thread-safe `MockJson` persistence out of the box and 1-line DI swapping to PostgreSQL / ClickHouse.

## Folder Structure

```text
backend/
├── PeakyBiller.sln
├── README.md
└── PeakyBiller.Api/
    ├── PeakyBiller.Api.csproj
    ├── Program.cs
    ├── appsettings.json
    ├── appsettings.Development.json
    ├── Properties/
    │   └── launchSettings.json
    ├── Controllers/
    │   ├── HealthController.cs      # GET /api/health
    │   ├── CommonController.cs      # /api/common/* (tenants, plans, tax-rules)
    │   ├── BillingController.cs     # /api/billing/* (products, invoices, offline sync)
    │   ├── ReportsController.cs     # /api/reports/* (summary, daily-sales, tax-breakdown)
    │   └── AdminController.cs       # /api/admin/* (overview, tenant status, plan updates)
    ├── Models/
    │   ├── Common/                  # Tenant.cs, Plan.cs, TaxRule.cs
    │   ├── Billing/                 # Product.cs, Invoice.cs
    │   └── Reports/                 # ReportsSummary.cs
    ├── Repositories/
    │   ├── Interfaces/              # ICommonRepository, IBillingRepository, IReportsRepository
    │   ├── MockJson/                # JsonFileStore + Mock*Repository implementations
    │   └── Database/                # 3-DB PostgreSQL / ClickHouse swap guide
    └── Data/
        └── mock/                    # tenants.json, plans.json, tax_rules.json, products.json, invoices.json, reports_summary.json
```

## Money, Currency & Multi-Tenancy Conventions

- **Minor Units Only:** All monetary fields use `long` (`*_minor`, e.g. `unit_price_minor`, `subtotal_minor`, `tax_amount_minor`, `total_amount_minor`, `mrr_minor`). Never floating-point types.
- **ISO 4217 Currency Codes:** Every tenant, plan, product, and invoice carries `currency_code` (e.g., `INR`, `GBP`, `USD`, `AED`) and `currency_exponent`.
- **Multi-Tenant Isolation:** Every tenant-owned record carries `tenant_id`.

## Running Locally (.NET 8 SDK)

```bash
cd backend
dotnet restore
dotnet run --project PeakyBiller.Api
```

- API base URL: `http://localhost:5080` (or `https://localhost:7080`)
- Swagger UI: `http://localhost:5080/swagger`
- Health check: `GET http://localhost:5080/api/health`

CORS is preconfigured in `Program.cs` and `appsettings.json` for:
- `apps/landing` (`http://localhost:4321`)
- `apps/app` (`http://localhost:5173`)
- `apps/admin` (`http://localhost:5174`, `http://localhost:5175`)

## Swapping MockJson to the 3 Production Databases

The API isolates persistence behind three repository interfaces:

| Interface | Logical DB | Recommended Engine | Responsibilities |
| :--- | :--- | :--- | :--- |
| `ICommonRepository` | `db_common` | PostgreSQL | Tenants, subscription plans, global/tenant tax rules |
| `IBillingRepository` | `db_billing` | PostgreSQL (with RLS on `tenant_id`) | Products, stock adjustments, immutable invoices, offline sync |
| `IReportsRepository` | `db_reports` | ClickHouse or PostgreSQL Read Replica | Aggregated MRR, daily sales series, tax collection breakdowns |

To switch from `MockJson` to production database implementations:
1. Add your database driver packages (e.g., `Npgsql.EntityFrameworkCore.PostgreSQL`, `Dapper`, or `ClickHouse.Client`) to `PeakyBiller.Api.csproj`.
2. Implement `ICommonRepository`, `IBillingRepository`, and `IReportsRepository` inside `Repositories/Database/` using `ConnectionStrings:DbCommon`, `ConnectionStrings:DbBilling`, and `ConnectionStrings:DbReports` from `appsettings.json`.
3. Update the 3 DI registrations in `PeakyBiller.Api/Program.cs` (1 line per DB):

```csharp
builder.Services.AddScoped<ICommonRepository, PostgresCommonRepository>();
builder.Services.AddScoped<IBillingRepository, PostgresBillingRepository>();
builder.Services.AddScoped<IReportsRepository, ReportsDatabaseRepository>();
```
