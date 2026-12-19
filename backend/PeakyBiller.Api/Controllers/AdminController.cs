using Microsoft.AspNetCore.Mvc;
using PeakyBiller.Api.Models.Common;
using PeakyBiller.Api.Repositories.Interfaces;

namespace PeakyBiller.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public sealed class AdminController : ControllerBase
{
    private readonly ICommonRepository _commonRepository;
    private readonly IReportsRepository _reportsRepository;

    public AdminController(ICommonRepository commonRepository, IReportsRepository reportsRepository)
    {
        _commonRepository = commonRepository;
        _reportsRepository = reportsRepository;
    }

    [HttpGet("overview")]
    public async Task<IActionResult> GetOverview(CancellationToken cancellationToken)
    {
        var tenants = await _commonRepository.GetTenantsAsync(cancellationToken);
        var plans = await _commonRepository.GetPlansAsync(cancellationToken);
        var summary = await _reportsRepository.GetSummaryAsync(cancellationToken: cancellationToken);

        return Ok(new
        {
            total_tenants = tenants.Count,
            active_tenants = tenants.Count(t => string.Equals(t.Status, "active", StringComparison.OrdinalIgnoreCase)),
            total_plans = plans.Count,
            total_mrr_minor = summary.TotalMrrMinor,
            mrr_currency_code = summary.MrrCurrencyCode,
            total_bills_processed = summary.TotalBillsProcessed,
            sync_success_rate_bps = summary.SyncSuccessRateBps
        });
    }

    [HttpPatch("tenants/{tenantId}/status")]
    public async Task<ActionResult<Tenant>> UpdateTenantStatus(
        string tenantId,
        [FromBody] UpdateTenantStatusRequest request,
        CancellationToken cancellationToken)
    {
        var updated = await _commonRepository.UpdateTenantStatusAsync(tenantId, request.Status, cancellationToken);
        return updated is null ? NotFound() : Ok(updated);
    }

    [HttpPatch("plans/{planId}")]
    public async Task<ActionResult<Plan>> UpdatePlan(
        string planId,
        [FromBody] UpdatePlanRequest request,
        CancellationToken cancellationToken)
    {
        var updated = await _commonRepository.UpdatePlanAsync(planId, request, cancellationToken);
        return updated is null ? NotFound() : Ok(updated);
    }
}
