using System.Collections.Concurrent;
using System.Text.Json;

namespace PeakyBiller.Api.Repositories.MockJson;

/// <summary>
/// Thread-safe JSON file store for MockJson repositories.
/// Uses per-file SemaphoreSlim locks and atomic temp-file replacement.
/// </summary>
public sealed class JsonFileStore
{
    private readonly string _basePath;
    private readonly ConcurrentDictionary<string, SemaphoreSlim> _locks = new(StringComparer.OrdinalIgnoreCase);

    private static readonly JsonSerializerOptions SerializerOptions = new()
    {
        WriteIndented = true,
        PropertyNameCaseInsensitive = true
    };

    public JsonFileStore(IWebHostEnvironment environment, IConfiguration configuration)
    {
        var configuredPath = configuration["MockData:BasePath"] ?? "Data/mock";
        _basePath = Path.IsPathRooted(configuredPath)
            ? configuredPath
            : Path.GetFullPath(Path.Combine(environment.ContentRootPath, configuredPath));

        Directory.CreateDirectory(_basePath);
    }

    public string GetFilePath(string fileName) => Path.Combine(_basePath, fileName);

    public async Task<List<T>> ReadListAsync<T>(string fileName, CancellationToken cancellationToken = default)
    {
        var filePath = GetFilePath(fileName);
        var gate = _locks.GetOrAdd(filePath, _ => new SemaphoreSlim(1, 1));

        await gate.WaitAsync(cancellationToken);
        try
        {
            return await ReadListInternalAsync<T>(filePath, cancellationToken);
        }
        finally
        {
            gate.Release();
        }
    }

    public async Task<T?> ReadObjectAsync<T>(string fileName, CancellationToken cancellationToken = default) where T : class
    {
        var filePath = GetFilePath(fileName);
        var gate = _locks.GetOrAdd(filePath, _ => new SemaphoreSlim(1, 1));

        await gate.WaitAsync(cancellationToken);
        try
        {
            if (!File.Exists(filePath))
            {
                return null;
            }

            await using var stream = File.OpenRead(filePath);
            return await JsonSerializer.DeserializeAsync<T>(stream, SerializerOptions, cancellationToken);
        }
        finally
        {
            gate.Release();
        }
    }

    public async Task<TResult> UpdateListAsync<TItem, TResult>(
        string fileName,
        Func<List<TItem>, TResult> mutator,
        CancellationToken cancellationToken = default)
    {
        var filePath = GetFilePath(fileName);
        var gate = _locks.GetOrAdd(filePath, _ => new SemaphoreSlim(1, 1));

        await gate.WaitAsync(cancellationToken);
        try
        {
            var items = await ReadListInternalAsync<TItem>(filePath, cancellationToken);
            var result = mutator(items);
            await WriteInternalAsync(filePath, items, cancellationToken);
            return result;
        }
        finally
        {
            gate.Release();
        }
    }

    private static async Task<List<T>> ReadListInternalAsync<T>(string filePath, CancellationToken cancellationToken)
    {
        if (!File.Exists(filePath))
        {
            return new List<T>();
        }

        await using var stream = File.OpenRead(filePath);
        var result = await JsonSerializer.DeserializeAsync<List<T>>(stream, SerializerOptions, cancellationToken);
        return result ?? new List<T>();
    }

    private static async Task WriteInternalAsync<T>(string filePath, T payload, CancellationToken cancellationToken)
    {
        var tempPath = $"{filePath}.{Guid.NewGuid():N}.tmp";
        await using (var stream = File.Create(tempPath))
        {
            await JsonSerializer.SerializeAsync(stream, payload, SerializerOptions, cancellationToken);
        }

        File.Move(tempPath, filePath, overwrite: true);
    }
}
