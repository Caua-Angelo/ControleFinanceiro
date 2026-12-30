# Proposal

## Why

É difícil escolher uma animação para a barra do Resumo só pela descrição: diferenças de ritmo e de entrada ficam claras quando as opções são vistas em movimento. Uma prévia local permitirá comparar as cinco alternativas com os mesmos valores antes de decidir qual comportamento manter.

## What Changes

- Adicionar uma página de comparação disponível apenas durante o desenvolvimento local.
- Exibir cinco animações da barra de receita com valores fictícios iguais e um controle para reproduzir a comparação.
- Manter a prévia fora da build de produção e sem chamadas à API.
- Respeitar a preferência de movimento reduzido.

## Capabilities

### New Capabilities

- `previsualizacao-animacoes`: página local para comparar animações da barra do Resumo.

### Modified Capabilities

Nenhuma.

## Impact

- Front-end React: rota ou entrada acessível apenas em desenvolvimento e componentes da prévia.
- Testes Vitest para presença das cinco alternativas, dados fictícios e controle de reprodução.
- Build de produção: a página de comparação não deve ser incluída nem acessível.
- Conferência visual em desktop e celular, nos modos claro e escuro, além do WAVE.
