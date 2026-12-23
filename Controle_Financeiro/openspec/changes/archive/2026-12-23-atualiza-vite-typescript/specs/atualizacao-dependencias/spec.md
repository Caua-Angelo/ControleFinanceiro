# Spec Delta

## ADDED Requirements

### Requirement: Verificação de tipos e lint do site
O build do site SHALL verificar os tipos antes de gerar os arquivos. O lint MUST usar uma versão do TypeScript aceita pelo typescript-eslint, mesmo que seja diferente da versão do build.

#### Scenario: Erro de tipo
- **WHEN** um arquivo do site tem um erro de tipo
- **THEN** o build falha e o check `build` reprova o PR

#### Scenario: Versão do TypeScript não aceita pelo lint
- **WHEN** o build usa uma versão do TypeScript que o typescript-eslint não aceita
- **THEN** o lint continua rodando com uma versão aceita
