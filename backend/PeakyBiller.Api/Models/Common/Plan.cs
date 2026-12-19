using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;

namespace PeakyBiller.Api.Models.Common;

public sealed class Plan
{
    [JsonPropertyName("plan_id")]
    public string PlanId { get; set; } = string.Empty;

    [JsonPropertyName("code")]
    public string Code { get; set; } = string.Empty;

    [JsonPropertyName("name")]
    public string Name { get; set; } = string.Empty;

    [JsonPropertyName("currency_code")]
    public string CurrencyCode { get; set; } = "USD";

    [JsonPropertyName("currency_exponent")]
    public int CurrencyExponent { get; set; } = 2;

    [JsonPropertyName("monthly_price_minor")]
    public long MonthlyPriceMinor { get; set; }

    [JsonPropertyName("annual_price_minor")]
    public long AnnualPriceMinor { get; set; }

    [JsonPropertyName("max_terminals")]
    public int MaxTerminals { get; set; }

    [JsonPropertyName("is_active")]
    public bool IsActive { get; set; } = true;

    [JsonPropertyName("features")]
    public Dictionary<string, bool> Features { get; set; } = new();
}

public sealed class UpdatePlanRequest
{
    [JsonPropertyName("name")]
    public string? Name { get; set; }

    [Range(0, long.MaxValue)]
    [JsonPropertyName("monthly_price_minor")]
    public long? MonthlyPriceMinor { get; set; }

    [Range(0, long.MaxValue)]
    [JsonPropertyName("annual_price_minor")]
    public long? AnnualPriceMinor { get; set; }

    [JsonPropertyName("max_terminals")]
    public int? MaxTerminals { get; set; }

    [JsonPropertyName("is_active")]
    public bool? IsActive { get; set; }

    [JsonPropertyName("features")]
    public Dictionary<string, bool>? Features { get; set; }
}
