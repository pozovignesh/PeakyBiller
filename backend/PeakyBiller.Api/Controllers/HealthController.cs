using Microsoft.AspNetCore.Mvc;
using PeakyBiller.Api.Repositories.Interfaces;

namespace PeakyBiller.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public sealed class HealthController : ControllerBase
{
    private readonly IConfiguration _configuration;
    private readonly ICommonRepository _commonRepository;
    private readonly IBillingRepository _billingRepository;
    private readonly IReportsRepository _reportsRepository;

    public HealthController(
        IConfiguration configuration,
        ICommonRepository commonRepository,
        IBillingRepository billingRepository,
        IReportsRepository reportsRepository)
    {
        _configuration = configuration;
        _commonRepository = commonRepository;
        _billingRepository = billingRepository;
        _reportsRepository = reportsRepository;
    }

    [HttpGet]
    public async Task<IActionResult> GetHealth(CancellationToken cancellationToken)
    {
        var tenants = await _commonRepository.GetTenantsAsync(cancellationToken);
        var products = await _billingRepository.GetProductsAsync(cancellationToken: cancellationToken);
        var summary = await _reportsRepository.GetSummaryAsync(cancellationToken: cancellationToken);

        return Ok(new
        {
            status = "healthy",
            service = "PeakyBiller.Api",
            storage_provider = _configuration["StorageProvider"] ?? "MockJson",
            timestamp_utc = DateTimeOffset.UtcNow,
            databases = new
            {
                db_common = new { status = "ok", tenant_count = tenants.Count },
                db_billing = new { status = "ok", product_count = products.Count },
                db_reports = new { status = "ok", total_bills_processed = summary.TotalBillsProcessed }
            }
        });
    }
}
