using PeakyBiller.Api.Models.Reports;
using PeakyBiller.Api.Repositories.Interfaces;

namespace PeakyBiller.Api.Repositories.MockJson;

public sealed class MockReportsRepository : IReportsRepository
{
    private const string ReportsSummaryFile = "reports_summary.json";

    private readonly JsonFileStore _store;

    public MockReportsRepository(JsonFileStore store)
    {
        _store = store;
    }

    public async Task<ReportsSummary> GetSummaryAsync(string? tenantId = null, CancellationToken cancellationToken = default)
    {
        var summary = await _store.ReadObjectAsync<ReportsSummary>(ReportsSummaryFile, cancellationToken)
            ?? new ReportsSummary();

        if (string.IsNullOrWhiteSpace(tenantId))
        {
            return summary;
        }

        return new ReportsSummary
        {
            GeneratedAt = summary.GeneratedAt,
            TotalMrrMinor = summary.TotalMrrMinor,
            MrrCurrencyCode = summary.MrrCurrencyCode,
            ActiveTenants = summary.ActiveTenants,
            TotalBillsProcessed = summary.TenantRevenues
                .Where(r => string.Equals(r.TenantId, tenantId, StringComparison.OrdinalIgnoreCase))
                .Sum(r => r.InvoiceCount),
            SyncSuccessRateBps = summary.SyncSuccessRateBps,
            TenantRevenues = summary.TenantRevenues
                .Where(r => string.Equals(r.TenantId, tenantId, StringComparison.OrdinalIgnoreCase))
                .ToList(),
            DailySales = summary.DailySales
                .Where(d => string.Equals(d.TenantId, tenantId, StringComparison.OrdinalIgnoreCase))
                .ToList(),
            TaxBreakdown = summary.TaxBreakdown
                .Where(t => string.Equals(t.TenantId, tenantId, StringComparison.OrdinalIgnoreCase))
                .ToList()
        };
    }

    public async Task<IReadOnlyList<DailySalesPoint>> GetDailySalesAsync(string? tenantId = null, CancellationToken cancellationToken = default)
    {
        var summary = await GetSummaryAsync(tenantId, cancellationToken);
        return summary.DailySales;
    }

    public async Task<IReadOnlyList<TaxCollectionBreakdown>> GetTaxBreakdownAsync(string? tenantId = null, CancellationToken cancellationToken = default)
    {
        var summary = await GetSummaryAsync(tenantId, cancellationToken);
        return summary.TaxBreakdown;
    }
}
