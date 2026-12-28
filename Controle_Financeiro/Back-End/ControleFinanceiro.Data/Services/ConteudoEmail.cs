using System.Net;

namespace ControleFinanceiro.Infra.Data.Services
{
    public record BotaoEmail(string Texto, string Link, string Validade);

    /// <summary>
    /// Conteúdo de um e-mail. As versões em texto e em HTML saem daqui, para não divergirem.
    /// O HTML usa tabelas e estilo em cada elemento porque os programas de e-mail ignoram boa parte do CSS.
    /// </summary>
    public record ConteudoEmail(string Assunto, string Nome, string Titulo, string Mensagem, BotaoEmail? Botao, string Aviso, string? LinkDesligar = null)
    {
        /// <summary>Arquivo publicado pelo site, em public/.</summary>
        public const string CaminhoDaImagem = "/emails/polvo.png";

        private const string Fonte = "font-family:Arial,Helvetica,sans-serif;";

        public string Texto()
        {
            var botao = Botao is null ? "" : $"Para continuar, abra o link abaixo:\n\n{Botao.Link}\n\n{Botao.Validade}\n\n";
            var desligar = LinkDesligar is null ? "" : $"\nPara não receber mais estes lembretes, abra:\n{LinkDesligar}\n";
            return $"Olá, {Nome}!\n\n{Mensagem}\n\n{botao}{Aviso}\n{desligar}";
        }

        public string Html(string enderecoDoSite)
        {
            var site = enderecoDoSite.TrimEnd('/');
            var siteVisivel = site.Split("://").Last();

            return $$"""
                <!DOCTYPE html>
                <html lang="pt-BR">
                <head>
                <meta charset="utf-8">
                <meta name="viewport" content="width=device-width, initial-scale=1">
                <meta name="color-scheme" content="light dark">
                <title>{{Escapar(Assunto)}}</title>
                <style>
                @media (max-width: 480px) {
                  .corpo { padding: 26px 22px !important; }
                  .botao { width: 100% !important; }
                }
                </style>
                <style>
                @media (prefers-color-scheme: dark) {
                  .fundo { background: #121212 !important; }
                  .cartao { background: #1f1f1f !important; border-color: #3c4043 !important; }
                  .texto { color: #e8eaed !important; }
                  .suave { color: #b4bcc6 !important; }
                  .link { color: #b9a8ff !important; }
                }
                </style>
                </head>
                <body class="fundo" style="margin:0;padding:0;background:#F2F6FA">
                <table class="fundo" role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#F2F6FA">
                <tr><td align="center" style="padding:24px 12px">
                <table class="cartao" role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#FFFFFF" style="max-width:520px;border:1px solid #D5DFEA;border-radius:16px;border-collapse:separate;overflow:hidden">
                <tr><td align="center" bgcolor="#0B1D33" style="padding:26px 24px 22px;border-radius:15px 15px 0 0">
                <img src="{{Escapar(site + CaminhoDaImagem)}}" width="104" height="104" alt="" style="display:block;border:0">
                <p style="{{Fonte}}margin:8px 0 0;font-size:22px;line-height:28px;font-weight:bold;color:#FFFFFF">Octapod</p>
                </td></tr>
                <tr><td class="corpo" style="padding:32px 36px">
                <h1 class="texto" style="{{Fonte}}margin:0 0 14px;font-size:24px;line-height:31px;color:#0B1D33">{{EscaparFrase(Titulo)}}</h1>
                <p class="texto" style="{{Fonte}}margin:0;font-size:16px;line-height:24px;color:#0B1D33">Olá, {{Escapar(Nome)}}! {{EscaparFrase(Mensagem)}}</p>
                {{HtmlDoBotao()}}
                <p class="suave" style="{{Fonte}}margin:20px 0 0;font-size:14px;line-height:22px;color:#4A5D73">{{EscaparFrase(Aviso)}}</p>
                {{HtmlDoEndereco()}}
                {{HtmlDoDesligar()}}
                </td></tr>
                </table>
                <p class="suave" style="{{Fonte}}margin:20px 0 0;font-size:13px;line-height:20px;color:#4A5D73">Octapod, seu controle financeiro<br><a class="link" href="{{Escapar(site)}}" style="color:#5A38E6">{{Escapar(siteVisivel)}}</a></p>
                </td></tr>
                </table>
                </body>
                </html>
                """;
        }

        private static string Escapar(string texto) => WebUtility.HtmlEncode(texto);

        /// <summary>Escapa e evita que "e-mail" seja partido no fim da linha.</summary>
        private static string EscaparFrase(string texto) =>
            Escapar(texto).Replace("e-mail", """<span style="white-space:nowrap">e-mail</span>""");

        private string HtmlDoBotao() => Botao is null ? "" :
            $"""
            <table class="botao" role="presentation" cellpadding="0" cellspacing="0" style="margin:24px 0 0">
            <tr><td align="center" bgcolor="#6D4AFF" style="border-radius:10px;background:#6D4AFF"><a href="{Escapar(Botao.Link)}" style="{Fonte}display:block;padding:15px 30px;font-size:16px;line-height:20px;font-weight:bold;color:#FFFFFF;text-decoration:none">{EscaparFrase(Botao.Texto)}</a></td></tr>
            </table>
            <p class="suave" style="{Fonte}margin:20px 0 0;font-size:14px;line-height:22px;color:#4A5D73">{EscaparFrase(Botao.Validade)}</p>
            """;

        private string HtmlDoDesligar() => LinkDesligar is null ? "" :
            $"""
            <p class="suave" style="{Fonte}margin:20px 0 0;font-size:13px;line-height:20px;color:#4A5D73">Não quer mais estes lembretes? <a class="link" href="{Escapar(LinkDesligar)}" style="color:#5A38E6">Desligar o lembrete</a></p>
            """;

        private string HtmlDoEndereco() => Botao is null ? "" :
            $"""
            <p class="suave" style="{Fonte}margin:20px 0 0;font-size:13px;line-height:20px;color:#4A5D73">Se o botão não abrir, copie este endereço no navegador:<br><a class="link" href="{Escapar(Botao.Link)}" style="color:#5A38E6;word-break:break-all">{Escapar(Botao.Link)}</a></p>
            """;
    }
}
