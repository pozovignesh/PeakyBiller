using PeakyBiller.Api.Models.Reports;

namespace PeakyBiller.Api.Repositories.Interfaces;

/// <summary>
/// Repository contract for db_reports (aggregated revenue, daily sales, and tax collection analytics).
/// </summary>
public interface IReportsRepository
{
    Task<ReportsSummary> GetSummaryAsync(string? tenantId = null, CancellationToken cancellationToken = default);
    Task<IReadOnlyList<DailySalesPoint>> GetDailySalesAsync(string? tenantId = null, CancellationToken cancellationToken = default);
    Task<IReadOnlyList<TaxCollectionBreakdown>> GetTaxBreakdownAsync(string? tenantId = null, CancellationToken cancellationToken = default);
}
