# Tasks

## 1. Back-end

- [x] 1.1 Cliente da brapi que lê a lista de preços, com a chave opcional, tempo limite e resposta inválida tratada como falha. Verificação: `Unit/Services/BrapiClienteTests.cs`.
- [x] 1.2 Serviço de cotações com cache de 30 minutos no pregão, preço mantido fora dele, último preço em caso de falha e uma busca só para pedidos ao mesmo tempo. Verificação: `Unit/Services/CotacaoServiceTests.cs`.
- [x] 1.3 Rota `GET /api/cotacoes`, só com login. Verificação: `Integration/Controllers/CotacaoControllerTests.cs`.
- [x] 1.4 Rota dos logos, só para códigos da lista, com cache e proteção contra script no SVG. Verificação: `Integration/Controllers/CotacaoControllerTests.cs`.

## 2. Front-end

- [x] 2.1 `Utils/carteira.ts` com a posição, o preço médio, a variação, a rentabilidade e a parte de cada ativo, e os totais. Verificação: `Utils/carteira.test.ts`.
- [x] 2.2 Busca dos preços, sem travar a aba quando falha. Verificação: `Services/CotacaoService.test.ts`.
- [x] 2.3 Card "Sua carteira", com resumo, logos e ordem por coluna, em tabela no computador e em lista no celular. Verificação: `Components/SuaCarteira.test.tsx`.
- [x] 2.4 Card "Vendas". Verificação: `Components/VendasDeAtivos.test.tsx`.
- [x] 2.5 Painel de proventos com título menor e a cor dos cards. Verificação: `Components/AbaInvestimentos.test.tsx`.
- [x] 2.6 README com a variável e a fonte dos preços, e a aba nos dados do Lighthouse. Verificação: `ferramentas/lighthouse/apiFicticia.test.ts`.

- [x] 2.7 "i" de informação, no mouse, no toque e no teclado, com as explicações da carteira e do que são proventos. Verificação: `Components/Informacao.test.tsx` e `Components/SuaCarteira.test.tsx`.
- [x] 2.8 Política de conteúdo que aceita os logos vindos da API. Verificação: `ferramentas/politicaDeConteudo.test.ts`.

## 3. Conferência geral

- [x] 3.1 Rodar os testes do back e do front, o lint, o build e o Lighthouse. Como complemento, passar o WAVE na aba, nos modos claro e escuro, no computador e no celular.
