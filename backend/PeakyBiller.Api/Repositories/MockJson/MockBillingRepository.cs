using PeakyBiller.Api.Models.Billing;
using PeakyBiller.Api.Repositories.Interfaces;

namespace PeakyBiller.Api.Repositories.MockJson;

public sealed class MockBillingRepository : IBillingRepository
{
    private const string ProductsFile = "products.json";
    private const string InvoicesFile = "invoices.json";

    private readonly JsonFileStore _store;

    public MockBillingRepository(JsonFileStore store)
    {
        _store = store;
    }

    public async Task<IReadOnlyList<Product>> GetProductsAsync(string? tenantId = null, string? search = null, CancellationToken cancellationToken = default)
    {
        var products = await _store.ReadListAsync<Product>(ProductsFile, cancellationToken);
        IEnumerable<Product> query = products;

        if (!string.IsNullOrWhiteSpace(tenantId))
        {
            query = query.Where(p => string.Equals(p.TenantId, tenantId, StringComparison.OrdinalIgnoreCase));
        }

        if (!string.IsNullOrWhiteSpace(search))
        {
            var term = search.Trim();
            query = query.Where(p =>
                p.Name.Contains(term, StringComparison.OrdinalIgnoreCase) ||
                p.Sku.Contains(term, StringComparison.OrdinalIgnoreCase) ||
                (p.Barcode?.Contains(term, StringComparison.OrdinalIgnoreCase) ?? false));
        }

        return query.ToList();
    }

    public async Task<Product?> GetProductByIdAsync(string productId, CancellationToken cancellationToken = default)
    {
        var products = await _store.ReadListAsync<Product>(ProductsFile, cancellationToken);
        return products.FirstOrDefault(p => string.Equals(p.ProductId, productId, StringComparison.OrdinalIgnoreCase));
    }

    public async Task<Product> CreateProductAsync(CreateProductRequest request, CancellationToken cancellationToken = default)
    {
        return await _store.UpdateListAsync<Product, Product>(
            ProductsFile,
            products =>
            {
                var product = new Product
                {
                    ProductId = $"prd_{Guid.NewGuid():N}"[..12],
                    TenantId = request.TenantId,
                    Sku = request.Sku.Trim().ToUpperInvariant(),
                    Barcode = request.Barcode,
                    Name = request.Name.Trim(),
                    Category = request.Category.Trim(),
                    CurrencyCode = request.CurrencyCode.ToUpperInvariant(),
                    CurrencyExponent = request.CurrencyExponent,
                    UnitPriceMinor = request.UnitPriceMinor,
                    TaxRuleId = request.TaxRuleId,
                    StockQty = request.StockQty,
                    IsActive = true,
                    UpdatedAt = DateTimeOffset.UtcNow
                };

                products.Add(product);
                return product;
            },
            cancellationToken);
    }

    public async Task<Product?> AdjustStockAsync(string productId, AdjustStockRequest request, CancellationToken cancellationToken = default)
    {
        return await _store.UpdateListAsync<Product, Product?>(
            ProductsFile,
            products =>
            {
                var product = products.FirstOrDefault(p =>
                    string.Equals(p.ProductId, productId, StringComparison.OrdinalIgnoreCase) &&
                    string.Equals(p.TenantId, request.TenantId, StringComparison.OrdinalIgnoreCase));

                if (product is null)
                {
                    return null;
                }

                product.StockQty += request.DeltaQty;
                product.UpdatedAt = DateTimeOffset.UtcNow;
                return product;
            },
            cancellationToken);
    }

    public async Task<IReadOnlyList<Invoice>> GetInvoicesAsync(string? tenantId = null, CancellationToken cancellationToken = default)
    {
        var invoices = await _store.ReadListAsync<Invoice>(InvoicesFile, cancellationToken);
        IEnumerable<Invoice> query = invoices;

        if (!string.IsNullOrWhiteSpace(tenantId))
        {
            query = query.Where(i => string.Equals(i.TenantId, tenantId, StringComparison.OrdinalIgnoreCase));
        }

        return query.OrderByDescending(i => i.IssuedAt).ToList();
    }

    public async Task<Invoice?> GetInvoiceByIdAsync(string invoiceId, CancellationToken cancellationToken = default)
    {
        var invoices = await _store.ReadListAsync<Invoice>(InvoicesFile, cancellationToken);
        return invoices.FirstOrDefault(i => string.Equals(i.InvoiceId, invoiceId, StringComparison.OrdinalIgnoreCase));
    }

    public async Task<Invoice> CreateInvoiceAsync(CreateInvoiceRequest request, CancellationToken cancellationToken = default)
    {
        return await _store.UpdateListAsync<Invoice, Invoice>(
            InvoicesFile,
            invoices =>
            {
                var invoice = BuildInvoice(request, invoices.Count + 1);
                invoices.Add(invoice);
                return invoice;
            },
            cancellationToken);
    }

    public async Task<InvoiceSyncResult> SyncOfflineInvoicesAsync(InvoiceSyncBatchRequest request, CancellationToken cancellationToken = default)
    {
        return await _store.UpdateListAsync<Invoice, InvoiceSyncResult>(
            InvoicesFile,
            invoices =>
            {
                var accepted = 0;
                var duplicates = 0;
                var syncedNumbers = new List<string>();

                foreach (var item in request.Invoices)
                {
                    item.TenantId = request.TenantId;
                    item.SyncedFromOffline = true;

                    if (!string.IsNullOrWhiteSpace(item.InvoiceNumber) &&
                        invoices.Any(existing =>
                            string.Equals(existing.TenantId, request.TenantId, StringComparison.OrdinalIgnoreCase) &&
                            string.Equals(existing.InvoiceNumber, item.InvoiceNumber, StringComparison.OrdinalIgnoreCase)))
                    {
                        duplicates++;
                        continue;
                    }

                    var created = BuildInvoice(item, invoices.Count + 1);
                    invoices.Add(created);
                    accepted++;
                    syncedNumbers.Add(created.InvoiceNumber);
                }

                return new InvoiceSyncResult
                {
                    TenantId = request.TenantId,
                    AcceptedCount = accepted,
                    DuplicateCount = duplicates,
                    SyncedInvoiceNumbers = syncedNumbers
                };
            },
            cancellationToken);
    }

    private static Invoice BuildInvoice(CreateInvoiceRequest request, int sequence)
    {
        var subtotalMinor = 0L;
        var taxAmountMinor = 0L;

        foreach (var line in request.LineItems)
        {
            var baseAmount = line.UnitPriceMinor * line.Quantity;
            var computedTax = line.TaxAmountMinor > 0
                ? line.TaxAmountMinor
                : (baseAmount * line.TaxRateBps) / 10_000;

            line.TaxAmountMinor = computedTax;
            line.LineTotalMinor = baseAmount + computedTax;

            subtotalMinor += baseAmount;
            taxAmountMinor += computedTax;
        }

        var totalMinor = Math.Max(0L, subtotalMinor + taxAmountMinor - request.DiscountMinor);
        var terminal = string.IsNullOrWhiteSpace(request.TerminalId) ? "T01" : request.TerminalId.ToUpperInvariant();
        var number = string.IsNullOrWhiteSpace(request.InvoiceNumber)
            ? $"INV-{DateTimeOffset.UtcNow:yyMM}-{terminal}-{sequence:D5}"
            : request.InvoiceNumber.Trim();

        return new Invoice
        {
            InvoiceId = $"inv_{Guid.NewGuid():N}"[..12],
            TenantId = request.TenantId,
            TerminalId = terminal,
            InvoiceNumber = number,
            CustomerName = string.IsNullOrWhiteSpace(request.CustomerName) ? "Walk-in Customer" : request.CustomerName.Trim(),
            CurrencyCode = request.CurrencyCode.ToUpperInvariant(),
            CurrencyExponent = request.CurrencyExponent,
            FxRateMicros = request.FxRateMicros,
            SubtotalMinor = subtotalMinor,
            TaxAmountMinor = taxAmountMinor,
            DiscountMinor = request.DiscountMinor,
            TotalAmountMinor = totalMinor,
            PaymentMethod = request.PaymentMethod,
            Status = "paid",
            SyncedFromOffline = request.SyncedFromOffline,
            IssuedAt = request.IssuedAt ?? DateTimeOffset.UtcNow,
            LineItems = request.LineItems
        };
    }
}
