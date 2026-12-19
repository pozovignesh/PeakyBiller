using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;

namespace PeakyBiller.Api.Models.Common;

public sealed class Tenant
{
    [JsonPropertyName("tenant_id")]
    public string TenantId { get; set; } = string.Empty;

    [JsonPropertyName("name")]
    public string Name { get; set; } = string.Empty;

    [JsonPropertyName("slug")]
    public string Slug { get; set; } = string.Empty;

    [JsonPropertyName("region")]
    public string Region { get; set; } = "ap-south-1";

    [JsonPropertyName("country_code")]
    public string CountryCode { get; set; } = "IN";

    [JsonPropertyName("currency_code")]
    public string CurrencyCode { get; set; } = "INR";

    [JsonPropertyName("currency_exponent")]
    public int CurrencyExponent { get; set; } = 2;

    [JsonPropertyName("timezone")]
    public string Timezone { get; set; } = "Asia/Kolkata";

    [JsonPropertyName("plan_id")]
    public string PlanId { get; set; } = "plan_growth";

    [JsonPropertyName("status")]
    public string Status { get; set; } = "active";

    [JsonPropertyName("mrr_minor")]
    public long MrrMinor { get; set; }

    [JsonPropertyName("active_terminals")]
    public int ActiveTerminals { get; set; }

    [JsonPropertyName("created_at")]
    public DateTimeOffset CreatedAt { get; set; } = DateTimeOffset.UtcNow;
}

public sealed class CreateTenantRequest
{
    [Required]
    [JsonPropertyName("name")]
    public string Name { get; set; } = string.Empty;

    [Required]
    [JsonPropertyName("slug")]
    public string Slug { get; set; } = string.Empty;

    [JsonPropertyName("region")]
    public string Region { get; set; } = "ap-south-1";

    [JsonPropertyName("country_code")]
    public string CountryCode { get; set; } = "IN";

    [JsonPropertyName("currency_code")]
    public string CurrencyCode { get; set; } = "INR";

    [JsonPropertyName("currency_exponent")]
    public int CurrencyExponent { get; set; } = 2;

    [JsonPropertyName("timezone")]
    public string Timezone { get; set; } = "Asia/Kolkata";

    [JsonPropertyName("plan_id")]
    public string PlanId { get; set; } = "plan_starter";
}

public sealed class UpdateTenantStatusRequest
{
    [Required]
    [JsonPropertyName("status")]
    public string Status { get; set; } = "active";
}
