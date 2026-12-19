using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;

namespace PeakyBiller.Api.Models.Billing;

public sealed class Product
{
    [JsonPropertyName("product_id")]
    public string ProductId { get; set; } = string.Empty;

    [JsonPropertyName("tenant_id")]
    public string TenantId { get; set; } = string.Empty;

    [JsonPropertyName("sku")]
    public string Sku { get; set; } = string.Empty;

    [JsonPropertyName("barcode")]
    public string? Barcode { get; set; }

    [JsonPropertyName("name")]
    public string Name { get; set; } = string.Empty;

    [JsonPropertyName("category")]
    public string Category { get; set; } = string.Empty;

    [JsonPropertyName("currency_code")]
    public string CurrencyCode { get; set; } = "INR";

    [JsonPropertyName("currency_exponent")]
    public int CurrencyExponent { get; set; } = 2;

    [JsonPropertyName("unit_price_minor")]
    public long UnitPriceMinor { get; set; }

    [JsonPropertyName("tax_rule_id")]
    public string TaxRuleId { get; set; } = string.Empty;

    [JsonPropertyName("stock_qty")]
    public int StockQty { get; set; }

    [JsonPropertyName("is_active")]
    public bool IsActive { get; set; } = true;

    [JsonPropertyName("updated_at")]
    public DateTimeOffset UpdatedAt { get; set; } = DateTimeOffset.UtcNow;
}

public sealed class CreateProductRequest
{
    [Required]
    [JsonPropertyName("tenant_id")]
    public string TenantId { get; set; } = string.Empty;

    [Required]
    [JsonPropertyName("sku")]
    public string Sku { get; set; } = string.Empty;

    [JsonPropertyName("barcode")]
    public string? Barcode { get; set; }

    [Required]
    [JsonPropertyName("name")]
    public string Name { get; set; } = string.Empty;

    [JsonPropertyName("category")]
    public string Category { get; set; } = "General";

    [Required]
    [JsonPropertyName("currency_code")]
    public string CurrencyCode { get; set; } = "INR";

    [JsonPropertyName("currency_exponent")]
    public int CurrencyExponent { get; set; } = 2;

    [Range(0, long.MaxValue)]
    [JsonPropertyName("unit_price_minor")]
    public long UnitPriceMinor { get; set; }

    [JsonPropertyName("tax_rule_id")]
    public string TaxRuleId { get; set; } = string.Empty;

    [JsonPropertyName("stock_qty")]
    public int StockQty { get; set; }
}

public sealed class AdjustStockRequest
{
    [Required]
    [JsonPropertyName("tenant_id")]
    public string TenantId { get; set; } = string.Empty;

    [JsonPropertyName("delta_qty")]
    public int DeltaQty { get; set; }

    [JsonPropertyName("reason")]
    public string Reason { get; set; } = "manual_adjustment";
}
