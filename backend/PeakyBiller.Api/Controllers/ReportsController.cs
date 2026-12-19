using Microsoft.AspNetCore.Mvc;
using PeakyBiller.Api.Models.Reports;
using PeakyBiller.Api.Repositories.Interfaces;

namespace PeakyBiller.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public sealed class ReportsController : ControllerBase
{
    private readonly IReportsRepository _reportsRepository;

    public ReportsController(IReportsRepository reportsRepository)
    {
        _reportsRepository = reportsRepository;
    }

    [HttpGet("summary")]
    public async Task<ActionResult<ReportsSummary>> GetSummary(
        [FromQuery(Name = "tenant_id")] string? tenantId,
        CancellationToken cancellationToken)
    {
        var summary = await _reportsRepository.GetSummaryAsync(tenantId, cancellationToken);
        return Ok(summary);
    }

    [HttpGet("daily-sales")]
    public async Task<ActionResult<IReadOnlyList<DailySalesPoint>>> GetDailySales(
        [FromQuery(Name = "tenant_id")] string? tenantId,
        CancellationToken cancellationToken)
    {
        var points = await _reportsRepository.GetDailySalesAsync(tenantId, cancellationToken);
        return Ok(points);
    }

    [HttpGet("tax-breakdown")]
    public async Task<ActionResult<IReadOnlyList<TaxCollectionBreakdown>>> GetTaxBreakdown(
        [FromQuery(Name = "tenant_id")] string? tenantId,
        CancellationToken cancellationToken)
    {
        var breakdown = await _reportsRepository.GetTaxBreakdownAsync(tenantId, cancellationToken);
        return Ok(breakdown);
    }
}
