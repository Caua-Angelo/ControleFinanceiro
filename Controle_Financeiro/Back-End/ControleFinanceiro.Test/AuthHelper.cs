using System.Net.Http.Json;

namespace ControleFinanceiro.Test.Integration.Helpers;

public static class AuthHelper
{
    public static async Task<string> ObterTokenAsync(HttpClient client, string email, string senha, bool manterConectado = false)
    {
        var response = await client.PostAsJsonAsync("/api/auth/login", new
        {
            Email = email,
            Senha = senha,
            ManterConectado = manterConectado
        });

        response.EnsureSuccessStatusCode();

        var body = await response.Content.ReadFromJsonAsync<System.Text.Json.JsonElement>();
        return body.GetProperty("token").GetString()!;
    }
}