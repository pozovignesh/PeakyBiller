using PeakyBiller.Api.Models.Common;

namespace PeakyBiller.Api.Repositories.Interfaces;

/// <summary>
/// Repository contract for db_common (tenants, subscription plans, and global/tenant tax rules).
/// </summary>
public interface ICommonRepository
{
    Task<IReadOnlyList<Tenant>> GetTenantsAsync(CancellationToken cancellationToken = default);
    Task<Tenant?> GetTenantByIdAsync(string tenantId, CancellationToken cancellationToken = default);
    Task<Tenant> CreateTenantAsync(CreateTenantRequest request, CancellationToken cancellationToken = default);
    Task<Tenant?> UpdateTenantStatusAsync(string tenantId, string status, CancellationToken cancellationToken = default);

    Task<IReadOnlyList<Plan>> GetPlansAsync(CancellationToken cancellationToken = default);
    Task<Plan?> GetPlanByIdAsync(string planId, CancellationToken cancellationToken = default);
    Task<Plan?> UpdatePlanAsync(string planId, UpdatePlanRequest request, CancellationToken cancellationToken = default);

    Task<IReadOnlyList<TaxRule>> GetTaxRulesAsync(string? tenantId = null, string? countryCode = null, CancellationToken cancellationToken = default);
    Task<TaxRule> CreateTaxRuleAsync(CreateTaxRuleRequest request, CancellationToken cancellationToken = default);
}
