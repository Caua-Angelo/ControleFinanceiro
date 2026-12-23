# Design

## Context

- A API roda em uma instância só no Render, que usa a Cloudflare na frente.
- Em um serviço no Render, `X-Forwarded-For` chega como `<o que o visitante mandou>, <IP real>, <IP da Cloudflare>, <IP interno>` (demonstração em github.com/johnbeynon/header-test). A API usava o último valor, que é o IP interno.

## Decisions

1. **IP por `CF-Connecting-IP`.** A Cloudflare preenche o cabeçalho e recusa a requisição de quem tenta mandar o próprio. Contar posições em `X-Forwarded-For` dependeria do número de proxies do Render, que não é documentado.
2. **Limite por IP, e não por conta.** Travar a conta deixaria qualquer pessoa bloquear o login de outra só errando a senha dela.
3. **Contar todas as tentativas, certas ou erradas.** É o mesmo mecanismo da recuperação de senha, e 10 logins em 15 minutos sobram para uso normal.
4. **IPv6 contado por bloco /64**, porque um único acesso costuma ter o bloco inteiro.
5. **Limites ajustáveis** por `LimitesAcesso__LoginsPorIp`, `LimitesAcesso__CadastrosPorIp` e `LimitesAcesso__JanelaMinutos`, sem mudar código.

## Risks / Trade-offs

- [Pessoas na mesma rede dividem o limite] → a espera é de no máximo 15 minutos, e o número pode subir por variável.
- [Ataque com muitos IPs passa] → o limite encarece o ataque, mas não o impede.
- [As contagens zeram quando a API reinicia] → aceitável com uma instância só.
- [O Render deixar de mandar `CF-Connecting-IP`] → a API volta a contar todos juntos. Conferir em produção depois do deploy.
