# Proposal

## Why

O AutoMapper virou um pacote comercial. O uso gratuito existe, mas pede uma chave renovada todo ano, e o projeto está sem chave. Ele só copia campos em quatro serviços, e os serviços mais novos do app já fazem isso com código próprio.

## What Changes

- As cópias entre o banco e as respostas da API passam a ser métodos simples, escritos no projeto.
- O pacote AutoMapper sai dos cinco projetos do back-end que o referenciam.
- Sai também o que ninguém usa: o mapeamento do resumo por pessoa e o seu DTO.
- **Nada muda para quem usa o app.** As respostas da API continuam com os mesmos campos, valores e mensagens.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `atualizacao-dependencias`: o back-end não pode voltar a depender do AutoMapper.

## Impact

- **Back-End**: `TransacaoService`, `CategoriaService`, `CartaoService`, `UsuarioService`, `Program.cs`, `DependencyInjection.cs`, os `.csproj` e o README.
- **Site e banco**: sem mudança e sem script.
- **Testes**: xUnit, com as respostas conferidas antes e depois da troca.
