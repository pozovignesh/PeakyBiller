using PeakyBiller.Api.Models.Billing;

namespace PeakyBiller.Api.Repositories.Interfaces;

/// <summary>
/// Repository contract for db_billing (tenant-scoped catalog, inventory, and immutable invoices).
/// </summary>
public interface IBillingRepository
{
    Task<IReadOnlyList<Product>> GetProductsAsync(string? tenantId = null, string? search = null, CancellationToken cancellationToken = default);
    Task<Product?> GetProductByIdAsync(string productId, CancellationToken cancellationToken = default);
    Task<Product> CreateProductAsync(CreateProductRequest request, CancellationToken cancellationToken = default);
    Task<Product?> AdjustStockAsync(string productId, AdjustStockRequest request, CancellationToken cancellationToken = default);

    Task<IReadOnlyList<Invoice>> GetInvoicesAsync(string? tenantId = null, CancellationToken cancellationToken = default);
    Task<Invoice?> GetInvoiceByIdAsync(string invoiceId, CancellationToken cancellationToken = default);
    Task<Invoice> CreateInvoiceAsync(CreateInvoiceRequest request, CancellationToken cancellationToken = default);
    Task<InvoiceSyncResult> SyncOfflineInvoicesAsync(InvoiceSyncBatchRequest request, CancellationToken cancellationToken = default);
}
