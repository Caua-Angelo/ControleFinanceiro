# Design

## Context

- `index.tsx` busca transações, compras parceladas e cartões; `useLimites` busca as categorias. `GestaoTransacoes` busca os quatro de novo, mais a conta.
- Depois de cada mudança, `GestaoTransacoes` recarrega a própria lista e avisa a página, que recarrega tudo outra vez.
- Listar as transações é o que lança as recorrentes vencidas. Por isso a lista de recorrentes só pode ser buscada depois.

## Goals / Non-Goals

**Goals:**
- Uma busca por mudança e uma só cópia dos dados na página.

**Non-Goals:**
- Biblioteca de cache de consultas. Seriam dados de uma página só.

## Decisions

1. **A página é a dona dos dados.** `GestaoTransacoes` recebe as listas prontas e perde a busca própria. A lista e os totais nunca discordam.
2. **Mostrar o que já chegou e atualizar por trás.** Só reaproveitar deixaria a aba com dados antigos se algo mudasse em outro aparelho, o que hoje não acontece. Se essa busca falhar, a lista continua na tela e o aviso de erro aparece.
3. **Aberta direto pelo endereço `?aba=transacoes`, a aba busca uma vez só**, e mostra "Carregando..." até a primeira resposta, como hoje.
4. **Só a resposta mais nova vale.** Uma busca iniciada antes de salvar pode chegar depois da que foi feita ao salvar; ela é descartada, para um item excluído não reaparecer.
5. **O aviso de sucesso continua saindo depois de a lista mudar.** A função de recarregar da página passa a devolver uma promessa, e a aba espera por ela.
6. **A lista de recorrentes espera a busca das transações**, com o número de versão que ela já usa.
7. **`usuarioId` sai do pedido.** Os DTOs de criar e editar não têm esse campo; a API usa o do login.
8. **WebP com qualidade 85 e as mesmas dimensões (cerca de 360 px).** A maior exibição tem 128 px, e um celular usa até 3 pontos por pixel. O nome guardado no cadastro do cartão (`nubank.png`) não muda; ele é só uma chave.

## Risks / Trade-offs

- [Mudança no componente que cadastra, edita e exclui] → os testes atuais de `GestaoTransacoes` continuam, adaptados aos dados recebidos, e entram os novos de contagem de consultas e de ordem das respostas.
- [A busca das categorias falha e a edição fica sem opções] → o aviso de erro de hoje continua, e abrir a aba tenta de novo.
- [Navegador muito antigo não abre WebP] → aceito: o CSS atual do site já pede navegadores mais novos.
