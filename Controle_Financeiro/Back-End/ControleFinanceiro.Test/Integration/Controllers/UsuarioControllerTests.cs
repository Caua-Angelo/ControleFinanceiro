using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using ControleFinanceiro.Application.DTO.Usuario;
using ControleFinanceiro.Domain.Models;
using ControleFinanceiro.Infraestructure.Data;
using ControleFinanceiro.Test.Integration.Helpers;
using FluentAssertions;
using Microsoft.Extensions.DependencyInjection;

namespace ControleFinanceiro.Test.Integration.Controllers;

public class UsuarioControllerTests : IClassFixture<CustomWebApplicationFactory>
{
    private readonly HttpClient _client;
    private readonly CustomWebApplicationFactory _factory;

    public UsuarioControllerTests(CustomWebApplicationFactory factory)
    {
        _factory = factory;
        _client = factory.CreateClient();
    }

    private async Task AutorizarClienteAsync()
    {
        using var scope = _factory.Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<ApplicationDBContext>();

        db.Usuario.Add(new Usuario(
            "Cauã",
            new DateOnly(2000, 1, 1),
            "usuario_auth@teste.com",
            BCrypt.Net.BCrypt.HashPassword("senha123")
        ));

        await db.SaveChangesAsync();

        var token = await AuthHelper.ObterTokenAsync(
            _client,
            "usuario_auth@teste.com",
            "senha123"
        );

        _client.DefaultRequestHeaders.Authorization =
            new AuthenticationHeaderValue("Bearer", token);
    }

    [Fact]
    public async Task GetMe_SemToken_DeveRetornar401()
    {
        var response = await _client.GetAsync("/api/usuarios/me");

        response.StatusCode.Should().Be(HttpStatusCode.Unauthorized);
    }

    [Fact]
    public async Task GetMe_ComToken_DeveRetornar200()
    {
        // Arrange
        await AutorizarClienteAsync();

        // Act
        var response = await _client.GetAsync("/api/usuarios/me");

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.OK);

        var body = await response.Content
            .ReadFromJsonAsync<UsuarioConsultarDTO>();

        body.Should().NotBeNull();
        body!.Email.Should().Be("usuario_auth@teste.com");
    }

    [Fact]
    public async Task PutMe_AtualizarUsuario_DeveRetornar200()
    {
        // Arrange
        await AutorizarClienteAsync();

        var atualizar = new UsuarioAlterarDTO
        {
            Nome = "Novo Nome",
            DataNascimento = new DateOnly(1995, 1, 1)
        };

        // Act
        var response = await _client.PutAsJsonAsync(
            "/api/usuarios/me",
            atualizar
        );

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.OK);

        var body = await response.Content
            .ReadFromJsonAsync<UsuarioConsultarDTO>();

        body!.Nome.Should().Be("Novo Nome");

        // Lê de novo: a resposta certa não prova que gravou.
        var salvo = await _client.GetFromJsonAsync<UsuarioConsultarDTO>("/api/usuarios/me");
        salvo!.Nome.Should().Be("Novo Nome");
        salvo.DataNascimento.Should().Be(new DateOnly(1995, 1, 1));
    }

    [Fact]
    public async Task PutMe_SemDataDeNascimento_ApagaAData()
    {
        await AutorizarClienteAsync();
        await _client.PutAsJsonAsync("/api/usuarios/me", new { Nome = "Ana", DataNascimento = "1995-01-01" });

        var resposta = await _client.PutAsJsonAsync("/api/usuarios/me", new { Nome = "Ana", DataNascimento = (string?)null });

        resposta.StatusCode.Should().Be(HttpStatusCode.OK);
        (await _client.GetFromJsonAsync<UsuarioConsultarDTO>("/api/usuarios/me"))!.DataNascimento.Should().BeNull();
    }

    [Fact]
    public async Task DeleteMe_SoExcluiComASenhaCerta()
    {
        await AutorizarClienteAsync();

        (await _client.DeleteAsync("/api/usuarios/me")).StatusCode.Should().Be(HttpStatusCode.BadRequest);
        foreach (var senha in new[] { "", "errada123" })
        {
            var recusa = await ExcluirAsync(senha);
            recusa.StatusCode.Should().Be(HttpStatusCode.BadRequest);
            (await recusa.Content.ReadAsStringAsync()).Should().Contain("Senha incorreta.");
        }
        (await _client.GetAsync("/api/usuarios/me")).StatusCode.Should().Be(HttpStatusCode.OK);

        (await ExcluirAsync("senha123")).StatusCode.Should().Be(HttpStatusCode.NoContent);

        (await _client.GetAsync("/api/usuarios/me")).StatusCode.Should().Be(HttpStatusCode.Unauthorized);
    }

    private Task<HttpResponseMessage> ExcluirAsync(string senha) =>
        _client.SendAsync(new HttpRequestMessage(HttpMethod.Delete, "/api/usuarios/me") { Content = JsonContent.Create(new { Senha = senha }) });

    [Fact]
    public async Task Register_CriarUsuario_DeveRetornar201()
    {
        var dto = new UsuarioIncluirDTO
        {
            Nome = "João",
            DataNascimento = new DateOnly(1998, 1, 1),
            Email = "joao@teste.com",
            Senha = "senha123"
        };

        var response = await _client.PostAsJsonAsync(
            "/api/auth/register",
            dto
        );

        response.StatusCode.Should().Be(HttpStatusCode.Created);
    }

    [Fact]
    public async Task Register_EmailDuplicado_DeveRetornar409()
    {
        var dto = new UsuarioIncluirDTO
        {
            Nome = "Duplicado",
            DataNascimento = new DateOnly(1998, 1, 1),
            Email = "duplicado@teste.com",
            Senha = "senha123"
        };

        await _client.PostAsJsonAsync(
            "/api/auth/register",
            dto
        );

        var response = await _client.PostAsJsonAsync(
            "/api/auth/register",
            dto
        );

        response.StatusCode.Should().Be(HttpStatusCode.Conflict);
    }

    [Fact]
    public async Task Register_NomeInvalido_DeveRetornar400()
    {
        var dto = new UsuarioIncluirDTO
        {
            Nome = "A",
            DataNascimento = new DateOnly(1998, 1, 1),
            Email = "invalido@teste.com",
            Senha = "senha123"
        };

        var response = await _client.PostAsJsonAsync(
            "/api/auth/register",
            dto
        );

        response.StatusCode.Should().Be(HttpStatusCode.BadRequest);
    }
}