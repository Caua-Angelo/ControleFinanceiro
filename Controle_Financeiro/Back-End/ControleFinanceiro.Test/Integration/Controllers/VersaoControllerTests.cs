using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using ControleFinanceiro.Test.Integration.Helpers;
using FluentAssertions;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;

namespace ControleFinanceiro.Test.Integration.Controllers;

public class VersaoControllerTests : IClassFixture<CustomWebApplicationFactory>
{
    private const string Senha = "senha1234";
    private const string Commit = "18d1e78b593f55f035787b525099b21cda0b5d9f";

    private readonly CustomWebApplicationFactory _factory;

    public VersaoControllerTests(CustomWebApplicationFactory factory)
    {
        _factory = factory;
    }

    [Fact]
    public async Task Get_SemLogin_Retorna401()
    {
        var client = ApiComAdmin("dono@teste.com").CreateClient();

        (await client.GetAsync("/api/versao")).StatusCode.Should().Be(HttpStatusCode.Unauthorized);
    }

    [Fact]
    public async Task Get_OutroUsuario_Retorna404SemOCommit()
    {
        var client = await EntrarAsync(ApiComAdmin("dono@teste.com"), $"outro_{Guid.NewGuid():N}@teste.com");

        var response = await client.GetAsync("/api/versao");

        response.StatusCode.Should().Be(HttpStatusCode.NotFound);
        (await response.Content.ReadAsStringAsync()).Should().NotContain(Commit);
    }

    [Fact]
    public async Task Get_Dono_RetornaOCommit()
    {
        var email = $"dono_{Guid.NewGuid():N}@teste.com";
        // A variável pode ser digitada com maiúsculas ou espaços.
        var client = await EntrarAsync(ApiComAdmin($" {email.ToUpperInvariant()} "), email);

        var response = await client.GetAsync("/api/versao");

        response.StatusCode.Should().Be(HttpStatusCode.OK);
        var body = await response.Content.ReadFromJsonAsync<Dictionary<string, string?>>();
        body.Should().BeEquivalentTo(new Dictionary<string, string?> { ["commit"] = Commit });
    }

    [Theory]
    [InlineData(null)]
    [InlineData("")]
    [InlineData("   ")]
    public async Task Get_SemAdminConfigurado_NinguemAcessa(string? admin)
    {
        var client = await EntrarAsync(ApiComAdmin(admin), $"alguem_{Guid.NewGuid():N}@teste.com");

        (await client.GetAsync("/api/versao")).StatusCode.Should().Be(HttpStatusCode.NotFound);
    }

    private WebApplicationFactory<Program> ApiComAdmin(string? email) =>
        _factory.WithWebHostBuilder(builder =>
        {
            builder.UseSetting("RENDER_GIT_COMMIT", Commit);
            if (email is not null)
                builder.UseSetting("Admin:Email", email);
        });

    private static async Task<HttpClient> EntrarAsync(WebApplicationFactory<Program> api, string email)
    {
        var client = api.CreateClient();
        (await client.PostAsJsonAsync("/api/auth/register", new
        {
            Nome = "Fulano",
            DataNascimento = new DateOnly(1990, 1, 1),
            Email = email,
            Senha
        })).StatusCode.Should().Be(HttpStatusCode.Created);

        client.DefaultRequestHeaders.Authorization =
            new AuthenticationHeaderValue("Bearer", await AuthHelper.ObterTokenAsync(client, email, Senha));
        return client;
    }
}
