# Design

## Decisões

1. **Cancelar o pedido de troca de e-mail.** Os links de troca em aberto são marcados como usados no mesmo `SaveAsync` da senha nova, nos três lugares em que a senha deixa de valer: troca no Perfil, link de recuperação e ligação com o Google. É o que já acontece no sentido contrário, com os links de senha. Guardar a versão da sessão no link também resolveria, mas pediria coluna nova e script no Supabase.

2. **Senha ao ligar o Google.** O clique no link de confirmação prova quem é o dono do e-mail, mas não quem criou a senha. Por isso `LigarAoGoogle` passa a apagar a senha sempre que `GoogleId` ainda está vazio, e não só quando o e-mail não foi confirmado.
   - Alternativa descartada: pedir a senha na tela do link de confirmação. Manteria a senha de quem liga o Google, mas atrapalharia todo cadastro em que o link é aberto em outro aparelho, e mexeria no site.

3. **Limites da confirmação.** O limite por conta usa a contagem que já existe no banco. O limite por IP fica na memória da API, como os outros, e soma o cadastro e o pedido de outro link. Não cobre quem usa muitos IPs; para isso continua o teto geral.

4. **Tamanho dos pedidos.** O limite de 1 MB fica no Kestrel e vale antes do login. Uma importação com o máximo de 500 linhas precisa caber, e um teste confere isso. O middleware deixa de ler o conteúdo em todo pedido: lê só no erro, até 16 KB. Uma rota que exige login recusa o pedido sem login antes de ler o conteúdo, então ali a resposta continua 401. Acima disso, o log registra só o tamanho.

## Riscos

- Quem tem senha e entra pelo Google pela primeira vez pode estranhar que a senha parou. O Perfil já mostra "Criar senha" nesse caso, e "Esqueci minha senha" também funciona.
- O repositório é público. A descrição do PR diz o que muda, sem ensinar a explorar o que existia, e o PR é aberto já com o código pronto.
