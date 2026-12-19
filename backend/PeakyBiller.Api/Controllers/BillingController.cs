using Microsoft.AspNetCore.Mvc;
using PeakyBiller.Api.Models.Billing;
using PeakyBiller.Api.Repositories.Interfaces;

namespace PeakyBiller.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public sealed class BillingController : ControllerBase
{
    private readonly IBillingRepository _billingRepository;

    public BillingController(IBillingRepository billingRepository)
    {
        _billingRepository = billingRepository;
    }

    [HttpGet("products")]
    public async Task<ActionResult<IReadOnlyList<Product>>> GetProducts(
        [FromQuery(Name = "tenant_id")] string? tenantId,
        [FromQuery] string? search,
        CancellationToken cancellationToken)
    {
        var products = await _billingRepository.GetProductsAsync(tenantId, search, cancellationToken);
        return Ok(products);
    }

    [HttpGet("products/{productId}")]
    public async Task<ActionResult<Product>> GetProduct(string productId, CancellationToken cancellationToken)
    {
        var product = await _billingRepository.GetProductByIdAsync(productId, cancellationToken);
        return product is null ? NotFound() : Ok(product);
    }

    [HttpPost("products")]
    public async Task<ActionResult<Product>> CreateProduct([FromBody] CreateProductRequest request, CancellationToken cancellationToken)
    {
        var created = await _billingRepository.CreateProductAsync(request, cancellationToken);
        return CreatedAtAction(nameof(GetProduct), new { productId = created.ProductId }, created);
    }

    [HttpPost("products/{productId}/stock")]
    public async Task<ActionResult<Product>> AdjustStock(
        string productId,
        [FromBody] AdjustStockRequest request,
        CancellationToken cancellationToken)
    {
        var updated = await _billingRepository.AdjustStockAsync(productId, request, cancellationToken);
        return updated is null ? NotFound() : Ok(updated);
    }

    [HttpGet("invoices")]
    public async Task<ActionResult<IReadOnlyList<Invoice>>> GetInvoices(
        [FromQuery(Name = "tenant_id")] string? tenantId,
        CancellationToken cancellationToken)
    {
        var invoices = await _billingRepository.GetInvoicesAsync(tenantId, cancellationToken);
        return Ok(invoices);
    }

    [HttpGet("invoices/{invoiceId}")]
    public async Task<ActionResult<Invoice>> GetInvoice(string invoiceId, CancellationToken cancellationToken)
    {
        var invoice = await _billingRepository.GetInvoiceByIdAsync(invoiceId, cancellationToken);
        return invoice is null ? NotFound() : Ok(invoice);
    }

    [HttpPost("invoices")]
    public async Task<ActionResult<Invoice>> CreateInvoice([FromBody] CreateInvoiceRequest request, CancellationToken cancellationToken)
    {
        var created = await _billingRepository.CreateInvoiceAsync(request, cancellationToken);
        return CreatedAtAction(nameof(GetInvoice), new { invoiceId = created.InvoiceId }, created);
    }

    [HttpPost("invoices/sync")]
    public async Task<ActionResult<InvoiceSyncResult>> SyncOfflineInvoices(
        [FromBody] InvoiceSyncBatchRequest request,
        CancellationToken cancellationToken)
    {
        var result = await _billingRepository.SyncOfflineInvoicesAsync(request, cancellationToken);
        return Ok(result);
    }
}
