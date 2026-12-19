using System.Text.Json.Serialization;

namespace PeakyBiller.Api.Models.Reports;

public sealed class ReportsSummary
{
    [JsonPropertyName("generated_at")]
    public DateTimeOffset GeneratedAt { get; set; } = DateTimeOffset.UtcNow;

    [JsonPropertyName("total_mrr_minor")]
    public long TotalMrrMinor { get; set; }

    [JsonPropertyName("mrr_currency_code")]
    public string MrrCurrencyCode { get; set; } = "USD";

    [JsonPropertyName("active_tenants")]
    public int ActiveTenants { get; set; }

    [JsonPropertyName("total_bills_processed")]
    public long TotalBillsProcessed { get; set; }

    [JsonPropertyName("sync_success_rate_bps")]
    public int SyncSuccessRateBps { get; set; } = 9998;

    [JsonPropertyName("tenant_revenues")]
    public List<TenantRevenueSummary> TenantRevenues { get; set; } = new();

    [JsonPropertyName("daily_sales")]
    public List<DailySalesPoint> DailySales { get; set; } = new();

    [JsonPropertyName("tax_breakdown")]
    public List<TaxCollectionBreakdown> TaxBreakdown { get; set; } = new();
}

public sealed class TenantRevenueSummary
{
    [JsonPropertyName("tenant_id")]
    public string TenantId { get; set; } = string.Empty;

    [JsonPropertyName("tenant_name")]
    public string TenantName { get; set; } = string.Empty;

    [JsonPropertyName("currency_code")]
    public string CurrencyCode { get; set; } = "INR";

    [JsonPropertyName("currency_exponent")]
    public int CurrencyExponent { get; set; } = 2;

    [JsonPropertyName("gross_sales_minor")]
    public long GrossSalesMinor { get; set; }

    [JsonPropertyName("tax_collected_minor")]
    public long TaxCollectedMinor { get; set; }

    [JsonPropertyName("invoice_count")]
    public long InvoiceCount { get; set; }
}

public sealed class DailySalesPoint
{
    [JsonPropertyName("date")]
    public string Date { get; set; } = string.Empty;

    [JsonPropertyName("tenant_id")]
    public string TenantId { get; set; } = string.Empty;

    [JsonPropertyName("currency_code")]
    public string CurrencyCode { get; set; } = "INR";

    [JsonPropertyName("gross_sales_minor")]
    public long GrossSalesMinor { get; set; }

    [JsonPropertyName("invoice_count")]
    public int InvoiceCount { get; set; }
}

public sealed class TaxCollectionBreakdown
{
    [JsonPropertyName("tenant_id")]
    public string TenantId { get; set; } = string.Empty;

    [JsonPropertyName("tax_regime")]
    public string TaxRegime { get; set; } = "GST";

    [JsonPropertyName("currency_code")]
    public string CurrencyCode { get; set; } = "INR";

    [JsonPropertyName("taxable_amount_minor")]
    public long TaxableAmountMinor { get; set; }

    [JsonPropertyName("tax_collected_minor")]
    public long TaxCollectedMinor { get; set; }
}
