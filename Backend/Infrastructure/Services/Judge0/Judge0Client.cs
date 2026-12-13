using Application.Judging.Dtos;
using Application.Judging.Interfaces;
using Domain.Enums;
using System;
using System.Collections.Generic;
using System.Globalization;
using System.Linq;
using System.Net.Http.Json;
using System.Text;
using System.Text.Json;
using System.Threading.Tasks;
using static System.Net.WebRequestMethods;

namespace Infrastructure.Services.Judge0
{
    public class Judge0Client(HttpClient _http) : IJudgeClient
    {
        static string? Encode(string? s) =>
    s is null ? null : Convert.ToBase64String(Encoding.UTF8.GetBytes(s));
        static string? Decode(string? s) =>
    s is null ? null : Encoding.UTF8.GetString(Convert.FromBase64String(s));
        public async Task<JudgeResult> RunAsync(JudgeRequest request, CancellationToken ct)
        {
            var body = new
            {
                source_code = Encode(request.SourceCode),
                language_id = Judge0Languages.ToId(request.Language),
                stdin = Encode(request.Input),
                expected_output = Encode(request.ExpectedOutput),
                cpu_time_limit = request.TimeLimitMs / 1000.0,
                memory_limit = request.MemoryLimitMb * 1024
            };

            // StringContent sends Content-Length
            using var content = new StringContent(
                JsonSerializer.Serialize(body), Encoding.UTF8, "application/json");

            using var res = await _http.PostAsync(
                "submissions?base64_encoded=true&wait=true", content, ct);

            var raw = await res.Content.ReadAsStringAsync(ct);

            if (!res.IsSuccessStatusCode)
                throw new InvalidOperationException($"Judge0 {(int)res.StatusCode}: {raw}");

            var j = JsonSerializer.Deserialize<Judge0Response>(raw, JsonSerializerOptions.Web);

            if (j?.Status is null)
                throw new InvalidOperationException($"Judge0 returned no status: {raw}");

            var verdict = j.Status.Id switch
            {
                3 => Verdict.Accepted,
                4 => Verdict.WrongAnswer,
                5 => Verdict.TimeLimitExceeded,
                6 => Verdict.CompilationError,
                >= 7 and <= 12 => Verdict.RuntimeError,
                _ => Verdict.InternalError
            };

            int? timeMs = double.TryParse(j.Time, CultureInfo.InvariantCulture, out var s)
                ? (int)(s * 1000)
                : null;

            return new JudgeResult(verdict, timeMs, j.Memory, Decode(j.CompileOutput));
        }

    }
}
