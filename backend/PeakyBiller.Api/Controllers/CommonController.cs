using Microsoft.AspNetCore.Mvc;
using PeakyBiller.Api.Models.Common;
using PeakyBiller.Api.Repositories.Interfaces;

namespace PeakyBiller.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public sealed class CommonController : ControllerBase
{
    private readonly ICommonRepository _commonRepository;

    public CommonController(ICommonRepository commonRepository)
    {
        _commonRepository = commonRepository;
    }

    [HttpGet("tenants")]
    public async Task<ActionResult<IReadOnlyList<Tenant>>> GetTenants(CancellationToken cancellationToken)
    {
        var tenants = await _commonRepository.GetTenantsAsync(cancellationToken);
        return Ok(tenants);
    }

    [HttpGet("tenants/{tenantId}")]
    public async Task<ActionResult<Tenant>> GetTenant(string tenantId, CancellationToken cancellationToken)
    {
        var tenant = await _commonRepository.GetTenantByIdAsync(tenantId, cancellationToken);
        return tenant is null ? NotFound() : Ok(tenant);
    }

    [HttpPost("tenants")]
    public async Task<ActionResult<Tenant>> CreateTenant([FromBody] CreateTenantRequest request, CancellationToken cancellationToken)
    {
        var created = await _commonRepository.CreateTenantAsync(request, cancellationToken);
        return CreatedAtAction(nameof(GetTenant), new { tenantId = created.TenantId }, created);
    }

    [HttpGet("plans")]
    public async Task<ActionResult<IReadOnlyList<Plan>>> GetPlans(CancellationToken cancellationToken)
    {
        var plans = await _commonRepository.GetPlansAsync(cancellationToken);
        return Ok(plans);
    }

    [HttpGet("tax-rules")]
    public async Task<ActionResult<IReadOnlyList<TaxRule>>> GetTaxRules(
        [FromQuery(Name = "tenant_id")] string? tenantId,
        [FromQuery(Name = "country_code")] string? countryCode,
        CancellationToken cancellationToken)
    {
        var rules = await _commonRepository.GetTaxRulesAsync(tenantId, countryCode, cancellationToken);
        return Ok(rules);
    }

    [HttpPost("tax-rules")]
    public async Task<ActionResult<TaxRule>> CreateTaxRule([FromBody] CreateTaxRuleRequest request, CancellationToken cancellationToken)
    {
        var created = await _commonRepository.CreateTaxRuleAsync(request, cancellationToken);
        return CreatedAtAction(nameof(GetTaxRules), new { tenant_id = created.TenantId }, created);
    }
}
