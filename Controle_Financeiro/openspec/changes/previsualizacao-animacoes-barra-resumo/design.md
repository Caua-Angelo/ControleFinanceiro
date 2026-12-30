# Design

## Context

A aplicação usa React Router, aplica o tema claro ou escuro antes da montagem do React e já tem utilitários CSS para movimento reduzido. A página da prévia precisa abrir sem a autenticação e sem os dados da API usados pela Visão geral. Ver `proposal.md` e `specs/previsualizacao-animacoes/spec.md`.

## Goals / Non-Goals

**Goals:**
- Permitir que Cauã abra uma rota local e compare as cinco opções com a mesma barra e os mesmos rótulos.
- Tornar claro o começo de cada movimento e permitir repetir a comparação.
- Garantir que a página e seus componentes não façam parte da build de produção.

**Non-Goals:**
- Alterar a animação usada pela Visão geral ou decidir qual alternativa será adotada.
- Criar uma ferramenta de comparação para usuários do site publicado.
- Buscar ou salvar dados de uma conta.

## Decisions

1. **Expor uma rota dedicada em desenvolvimento.** A rota `/dev/animacoes-barra` será registrada apenas quando `import.meta.env.DEV` for verdadeiro e renderizará uma página independente do `Layout` e de `PrivateRoute`. Isso permite abrir a prévia sem autenticação e evita sincronização de tema ou dados com a API. Alternativas consideradas: colocar um parâmetro temporário na Visão geral, que misturaria a ferramenta com a experiência do produto; criar uma entrada HTML separada, que exigiria configuração extra do Vite.

2. **Renderizar cinco cartões com valores estáticos comuns.** Cada cartão mostrará a mesma proporção de gasto, investimento e sobra. As variantes serão: preenchimento sequencial dos trechos; escala da barra inteira; máscara de revelação; entrada dos trechos com deslocamento e opacidade; barra imediata com entrada dos rótulos. Os dados ficam locais ao componente, sem importar serviços de transação.

3. **Reiniciar as animações pela remontagem de uma chave de reprodução.** O botão “Reproduzir todas” incrementará uma chave usada pelos cinco exemplos, fazendo com que cada animação recomece no mesmo clique. As animações respeitarão `prefers-reduced-motion`; nesse caso os elementos permanecem no estado final.

4. **Usar os tokens existentes de tema e de superfície.** A página usará classes e variáveis do projeto para fundo, texto, borda e cores dos trechos. A rotina global de tema continuará responsável por manter o modo já escolhido, sem uma lógica de tema específica para a prévia.

## Risks / Trade-offs

- **A rota pode aparecer na build de produção por erro na condição de ambiente** → incluir teste automatizado que verifica o registro condicionado e confirmar a ausência da página na build de produção.
- **Cinco barras em movimento ao mesmo tempo podem distrair** → manter duração curta, os cartões compactos e oferecer o botão de replay para iniciar uma nova comparação quando a pessoa estiver pronta.
- **O teste automatizado não confirma a qualidade visual em cada viewport e tema** → complementar com conferência manual em desktop/celular, claro/escuro e WAVE.

## Migration Plan

Não há migração. A página será usada pelo servidor local de desenvolvimento e removida da experiência de produção pelo build.
