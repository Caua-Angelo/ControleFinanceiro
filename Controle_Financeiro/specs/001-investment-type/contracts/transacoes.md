# Contrato HTTP: Transações

## Convenções

- Base: `/api/transacoes`.
- Requer autenticação JWT. O proprietário é obtido do token; o cliente não escolhe `UsuarioId` para autorizar operações.
- Os valores numéricos de `tipo` são compatibilidade pública: `1=Receita`, `2=Despesa`, `3=Investimento`.
- `data` é uma data civil ISO `YYYY-MM-DD` (`DateOnly`), sem horário.
- `valor` é decimal positivo; a persistência conserva precisão `decimal(18,2)`.
- Categoria deve ser global ou acessível ao usuário autenticado e sua finalidade deve corresponder ao tipo.

## Criar transação

`POST /api/transacoes`

Request (campos relevantes):

```json
{
  "descricao": "Aporte mensal",
  "valor": 250.00,
  "tipo": 3,
  "categoriaId": 17,
  "data": "2026-12-12",
  "cartaoId": null
}
```

Regras: aceitar `tipo` 1, 2 ou 3; validar finalidade da categoria; permitir `cartaoId` apenas para Despesa; rejeitar data posterior à data local atual do servidor. A resposta de sucesso mantém o DTO atual `TransacaoConsultarDTO` e inclui `tipo=3`, finalidade da categoria e os campos existentes.

## Atualizar transação

`PUT /api/transacoes/{id}`

Usa os mesmos campos e regras de criação. A transação deve pertencer ao usuário autenticado. Alterar o tipo exige categoria compatível; uma categoria incompatível ou cartão em Receita/Investimento deve rejeitar a operação sem salvar.

## Consultar transações

- `GET /api/transacoes`: lista as transações do usuário autenticado.
- `GET /api/transacoes/{id}`: consulta uma transação do usuário autenticado.

O DTO existente retorna `tipo` numérico e `finalidadeCategoria`; clientes apresentam o valor 3 como Investimento na lista e nos detalhes.

## Respostas de erro

Preservar o formato de erro atual do middleware/API. A operação deve falhar para tipo fora dos valores conhecidos, categoria inexistente/inacessível/incompatível, cartão de outro usuário, cartão associado a tipo diferente de Despesa, data futura ou tentativa de acesso à transação de outro usuário. Nenhuma falha deve deixar alteração parcial.

## Compatibilidade

Não alterar o significado de `1` ou `2`, nomes/caminhos dos endpoints, formato dos DTOs, nem adicionar um novo endpoint. `3` passa a ser um valor aceito e reconhecido pelos clientes atualizados.
