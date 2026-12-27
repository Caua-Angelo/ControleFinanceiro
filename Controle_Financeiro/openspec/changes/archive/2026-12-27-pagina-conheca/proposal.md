# Página Conheça

## Why
Quem chega ao Octapod sem conta só vê o login e uma frase. Não há onde ver o que o site faz antes de se cadastrar, nem um endereço para mandar a quem quer conhecê-lo.

## What Changes
- Página nova em `/conheca`, aberta sem login: à esquerda, cinco assuntos (Calendário, Fatura do cartão, Limites de gasto, Metas e Investimentos); à direita, um exemplo da tela do Octapod com dados inventados. Escolher um assunto acende a parte dele no exemplo.
- No computador, o assunto troca sozinho a cada 4 segundos, até a pessoa escolher um ou pausar. No celular ele não troca sozinho, e escolher um assunto rola até a parte dele.
- No topo ficam "Entrar" e "Criar conta". Quem já está com a conta aberta vê "Abrir o Octapod".
- O login ganha o botão "Conheça o Octapod". Quem abre o site sem login continua caindo no login, e a página não aparece depois de entrar.

Baseado no bloco features-22 do React Bits Pro, com código próprio.

## Capabilities

### New Capabilities
- `pagina-conheca`: a página de apresentação e o caminho até ela.

### Modified Capabilities
- `qualidade-do-site`: a página entra na medição do Lighthouse.

## Impact
- Só o site: `ConhecaPage.tsx`, a rota, um botão em `LoginPage.tsx`, um ícone novo, a medição do Lighthouse e os testes. Sem mudança na API nem no banco e sem pacote novo.
- A página é baixada só quando é aberta, para não pesar no login.
