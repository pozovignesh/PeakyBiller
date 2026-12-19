using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;

namespace PeakyBiller.Api.Models.Common;

public sealed class TaxRule
{
    [JsonPropertyName("tax_rule_id")]
    public string TaxRuleId { get; set; } = string.Empty;

    [JsonPropertyName("tenant_id")]
    public string TenantId { get; set; } = "global";

    [JsonPropertyName("country_code")]
    public string CountryCode { get; set; } = "IN";

    [JsonPropertyName("tax_regime")]
    public string TaxRegime { get; set; } = "GST";

    [JsonPropertyName("name")]
    public string Name { get; set; } = string.Empty;

    [JsonPropertyName("rate_bps")]
    public int RateBps { get; set; }

    [JsonPropertyName("is_inclusive")]
    public bool IsInclusive { get; set; }

    [JsonPropertyName("is_active")]
    public bool IsActive { get; set; } = true;

    [JsonPropertyName("components")]
    public List<TaxComponent> Components { get; set; } = new();
}

public sealed class TaxComponent
{
    [JsonPropertyName("code")]
    public string Code { get; set; } = string.Empty;

    [JsonPropertyName("rate_bps")]
    public int RateBps { get; set; }
}

public sealed class CreateTaxRuleRequest
{
    [JsonPropertyName("tenant_id")]
    public string TenantId { get; set; } = "global";

    [Required]
    [JsonPropertyName("country_code")]
    public string CountryCode { get; set; } = string.Empty;

    [Required]
    [JsonPropertyName("tax_regime")]
    public string TaxRegime { get; set; } = string.Empty;

    [Required]
    [JsonPropertyName("name")]
    public string Name { get; set; } = string.Empty;

    [Range(0, 10000)]
    [JsonPropertyName("rate_bps")]
    public int RateBps { get; set; }

    [JsonPropertyName("is_inclusive")]
    public bool IsInclusive { get; set; }

    [JsonPropertyName("components")]
    public List<TaxComponent> Components { get; set; } = new();
}
