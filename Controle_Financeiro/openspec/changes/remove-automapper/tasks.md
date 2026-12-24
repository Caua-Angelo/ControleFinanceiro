# Tasks

## 1. Segurança antes da troca

- [ ] 1.1 Escrever testes que comparam a resposta inteira de transação, categoria, cartão e usuário. Verificação: novo `RespostasDaApiTests`, passando ainda com o AutoMapper.

## 2. Troca

- [ ] 2.1 Criar os métodos `ParaDTO()` e usá-los nos quatro serviços. Verificação: `RespostasDaApiTests` sem alteração e os testes que já existem.
- [ ] 2.2 Remover o AutoMapper dos projetos, o `MappingProfile` e o DTO sem uso, e atualizar o README. Verificação: novo caso em `PacotesDoBackEndTests`.

## 3. Conferência geral

- [ ] 3.1 Rodar todos os testes do back-end, com o Postgres, e montar a imagem Docker no CI, sem erros.
