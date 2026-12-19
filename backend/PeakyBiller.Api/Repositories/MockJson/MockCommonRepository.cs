using PeakyBiller.Api.Models.Common;
using PeakyBiller.Api.Repositories.Interfaces;

namespace PeakyBiller.Api.Repositories.MockJson;

public sealed class MockCommonRepository : ICommonRepository
{
    private const string TenantsFile = "tenants.json";
    private const string PlansFile = "plans.json";
    private const string TaxRulesFile = "tax_rules.json";

    private readonly JsonFileStore _store;

    public MockCommonRepository(JsonFileStore store)
    {
        _store = store;
    }

    public async Task<IReadOnlyList<Tenant>> GetTenantsAsync(CancellationToken cancellationToken = default)
    {
        return await _store.ReadListAsync<Tenant>(TenantsFile, cancellationToken);
    }

    public async Task<Tenant?> GetTenantByIdAsync(string tenantId, CancellationToken cancellationToken = default)
    {
        var tenants = await _store.ReadListAsync<Tenant>(TenantsFile, cancellationToken);
        return tenants.FirstOrDefault(t => string.Equals(t.TenantId, tenantId, StringComparison.OrdinalIgnoreCase));
    }

    public async Task<Tenant> CreateTenantAsync(CreateTenantRequest request, CancellationToken cancellationToken = default)
    {
        var plans = await _store.ReadListAsync<Plan>(PlansFile, cancellationToken);
        var plan = plans.FirstOrDefault(p => string.Equals(p.PlanId, request.PlanId, StringComparison.OrdinalIgnoreCase));

        return await _store.UpdateListAsync<Tenant, Tenant>(
            TenantsFile,
            tenants =>
            {
                var tenant = new Tenant
                {
                    TenantId = $"ten_{Guid.NewGuid():N}"[..12],
                    Name = request.Name.Trim(),
                    Slug = request.Slug.Trim().ToLowerInvariant(),
                    Region = request.Region,
                    CountryCode = request.CountryCode.ToUpperInvariant(),
                    CurrencyCode = request.CurrencyCode.ToUpperInvariant(),
                    CurrencyExponent = request.CurrencyExponent,
                    Timezone = request.Timezone,
                    PlanId = request.PlanId,
                    Status = "active",
                    MrrMinor = plan?.MonthlyPriceMinor ?? 0,
                    ActiveTerminals = 1,
                    CreatedAt = DateTimeOffset.UtcNow
                };

                tenants.Add(tenant);
                return tenant;
            },
            cancellationToken);
    }

    public async Task<Tenant?> UpdateTenantStatusAsync(string tenantId, string status, CancellationToken cancellationToken = default)
    {
        return await _store.UpdateListAsync<Tenant, Tenant?>(
            TenantsFile,
            tenants =>
            {
                var tenant = tenants.FirstOrDefault(t => string.Equals(t.TenantId, tenantId, StringComparison.OrdinalIgnoreCase));
                if (tenant is null)
                {
                    return null;
                }

                tenant.Status = status.Trim().ToLowerInvariant();
                return tenant;
            },
            cancellationToken);
    }

    public async Task<IReadOnlyList<Plan>> GetPlansAsync(CancellationToken cancellationToken = default)
    {
        return await _store.ReadListAsync<Plan>(PlansFile, cancellationToken);
    }

    public async Task<Plan?> GetPlanByIdAsync(string planId, CancellationToken cancellationToken = default)
    {
        var plans = await _store.ReadListAsync<Plan>(PlansFile, cancellationToken);
        return plans.FirstOrDefault(p => string.Equals(p.PlanId, planId, StringComparison.OrdinalIgnoreCase));
    }

    public async Task<Plan?> UpdatePlanAsync(string planId, UpdatePlanRequest request, CancellationToken cancellationToken = default)
    {
        return await _store.UpdateListAsync<Plan, Plan?>(
            PlansFile,
            plans =>
            {
                var plan = plans.FirstOrDefault(p => string.Equals(p.PlanId, planId, StringComparison.OrdinalIgnoreCase));
                if (plan is null)
                {
                    return null;
                }

                if (!string.IsNullOrWhiteSpace(request.Name))
                {
                    plan.Name = request.Name.Trim();
                }

                if (request.MonthlyPriceMinor.HasValue)
                {
                    plan.MonthlyPriceMinor = request.MonthlyPriceMinor.Value;
                }

                if (request.AnnualPriceMinor.HasValue)
                {
                    plan.AnnualPriceMinor = request.AnnualPriceMinor.Value;
                }

                if (request.MaxTerminals.HasValue)
                {
                    plan.MaxTerminals = request.MaxTerminals.Value;
                }

                if (request.IsActive.HasValue)
                {
                    plan.IsActive = request.IsActive.Value;
                }

                if (request.Features is not null)
                {
                    plan.Features = request.Features;
                }

                return plan;
            },
            cancellationToken);
    }

    public async Task<IReadOnlyList<TaxRule>> GetTaxRulesAsync(string? tenantId = null, string? countryCode = null, CancellationToken cancellationToken = default)
    {
        var rules = await _store.ReadListAsync<TaxRule>(TaxRulesFile, cancellationToken);
        IEnumerable<TaxRule> query = rules;

        if (!string.IsNullOrWhiteSpace(tenantId))
        {
            query = query.Where(r =>
                string.Equals(r.TenantId, tenantId, StringComparison.OrdinalIgnoreCase) ||
                string.Equals(r.TenantId, "global", StringComparison.OrdinalIgnoreCase));
        }

        if (!string.IsNullOrWhiteSpace(countryCode))
        {
            query = query.Where(r => string.Equals(r.CountryCode, countryCode, StringComparison.OrdinalIgnoreCase));
        }

        return query.ToList();
    }

    public async Task<TaxRule> CreateTaxRuleAsync(CreateTaxRuleRequest request, CancellationToken cancellationToken = default)
    {
        return await _store.UpdateListAsync<TaxRule, TaxRule>(
            TaxRulesFile,
            rules =>
            {
                var rule = new TaxRule
                {
                    TaxRuleId = $"tax_{Guid.NewGuid():N}"[..12],
                    TenantId = string.IsNullOrWhiteSpace(request.TenantId) ? "global" : request.TenantId,
                    CountryCode = request.CountryCode.ToUpperInvariant(),
                    TaxRegime = request.TaxRegime.ToUpperInvariant(),
                    Name = request.Name.Trim(),
                    RateBps = request.RateBps,
                    IsInclusive = request.IsInclusive,
                    IsActive = true,
                    Components = request.Components
                };

                rules.Add(rule);
                return rule;
            },
            cancellationToken);
    }
}
