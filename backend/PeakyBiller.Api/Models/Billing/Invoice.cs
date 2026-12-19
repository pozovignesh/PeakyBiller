using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;

namespace PeakyBiller.Api.Models.Billing;

public sealed class Invoice
{
    [JsonPropertyName("invoice_id")]
    public string InvoiceId { get; set; } = string.Empty;

    [JsonPropertyName("tenant_id")]
    public string TenantId { get; set; } = string.Empty;

    [JsonPropertyName("terminal_id")]
    public string TerminalId { get; set; } = "T01";

    [JsonPropertyName("invoice_number")]
    public string InvoiceNumber { get; set; } = string.Empty;

    [JsonPropertyName("customer_name")]
    public string CustomerName { get; set; } = "Walk-in Customer";

    [JsonPropertyName("currency_code")]
    public string CurrencyCode { get; set; } = "INR";

    [JsonPropertyName("currency_exponent")]
    public int CurrencyExponent { get; set; } = 2;

    [JsonPropertyName("fx_rate_micros")]
    public long FxRateMicros { get; set; } = 1_000_000;

    [JsonPropertyName("subtotal_minor")]
    public long SubtotalMinor { get; set; }

    [JsonPropertyName("tax_amount_minor")]
    public long TaxAmountMinor { get; set; }

    [JsonPropertyName("discount_minor")]
    public long DiscountMinor { get; set; }

    [JsonPropertyName("total_amount_minor")]
    public long TotalAmountMinor { get; set; }

    [JsonPropertyName("payment_method")]
    public string PaymentMethod { get; set; } = "UPI";

    [JsonPropertyName("status")]
    public string Status { get; set; } = "paid";

    [JsonPropertyName("synced_from_offline")]
    public bool SyncedFromOffline { get; set; }

    [JsonPropertyName("issued_at")]
    public DateTimeOffset IssuedAt { get; set; } = DateTimeOffset.UtcNow;

    [JsonPropertyName("line_items")]
    public List<InvoiceLineItem> LineItems { get; set; } = new();
}

public sealed class InvoiceLineItem
{
    [JsonPropertyName("product_id")]
    public string ProductId { get; set; } = string.Empty;

    [JsonPropertyName("sku")]
    public string Sku { get; set; } = string.Empty;

    [JsonPropertyName("name")]
    public string Name { get; set; } = string.Empty;

    [JsonPropertyName("quantity")]
    public int Quantity { get; set; }

    [JsonPropertyName("unit_price_minor")]
    public long UnitPriceMinor { get; set; }

    [JsonPropertyName("tax_rate_bps")]
    public int TaxRateBps { get; set; }

    [JsonPropertyName("tax_amount_minor")]
    public long TaxAmountMinor { get; set; }

    [JsonPropertyName("line_total_minor")]
    public long LineTotalMinor { get; set; }
}

public sealed class CreateInvoiceRequest
{
    [Required]
    [JsonPropertyName("tenant_id")]
    public string TenantId { get; set; } = string.Empty;

    [JsonPropertyName("terminal_id")]
    public string TerminalId { get; set; } = "T01";

    [JsonPropertyName("invoice_number")]
    public string? InvoiceNumber { get; set; }

    [JsonPropertyName("customer_name")]
    public string CustomerName { get; set; } = "Walk-in Customer";

    [Required]
    [JsonPropertyName("currency_code")]
    public string CurrencyCode { get; set; } = "INR";

    [JsonPropertyName("currency_exponent")]
    public int CurrencyExponent { get; set; } = 2;

    [JsonPropertyName("fx_rate_micros")]
    public long FxRateMicros { get; set; } = 1_000_000;

    [JsonPropertyName("discount_minor")]
    public long DiscountMinor { get; set; }

    [JsonPropertyName("payment_method")]
    public string PaymentMethod { get; set; } = "UPI";

    [JsonPropertyName("synced_from_offline")]
    public bool SyncedFromOffline { get; set; }

    [JsonPropertyName("issued_at")]
    public DateTimeOffset? IssuedAt { get; set; }

    [Required]
    [MinLength(1)]
    [JsonPropertyName("line_items")]
    public List<InvoiceLineItem> LineItems { get; set; } = new();
}

public sealed class InvoiceSyncBatchRequest
{
    [Required]
    [JsonPropertyName("tenant_id")]
    public string TenantId { get; set; } = string.Empty;

    [Required]
    [JsonPropertyName("invoices")]
    public List<CreateInvoiceRequest> Invoices { get; set; } = new();
}

public sealed class InvoiceSyncResult
{
    [JsonPropertyName("tenant_id")]
    public string TenantId { get; set; } = string.Empty;

    [JsonPropertyName("accepted_count")]
    public int AcceptedCount { get; set; }

    [JsonPropertyName("duplicate_count")]
    public int DuplicateCount { get; set; }

    [JsonPropertyName("synced_invoice_numbers")]
    public List<string> SyncedInvoiceNumbers { get; set; } = new();
}
