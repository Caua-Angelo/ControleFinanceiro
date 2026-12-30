# Design

## Context

Ver `proposal.md` para a motivação. Hoje, `layout.tsx` desenha a marca e as ações da conta; `Pages/index.tsx` desenha as abas e os filtros do Resumo. A integração exige coordenar os dois pontos sem duplicar os controles nem mudar o conteúdo das outras rotas.

## Goals / Non-Goals

**Goals:**

- Construir uma única superfície de cabeçalho no Resumo, alinhada ao conceito visual selecionado.
- Compartilhar a apresentação e as ações da conta com o layout existente.
- Preservar navegação por teclado, links, tema, sair e menu móvel.

**Non-Goals:**

- Alterar comportamento ou aparência do conteúdo das páginas Perfil, Versão e Privacidade.
- Alterar lógica de filtros, dados, rotas de abas, API ou persistência.
- Introduzir dependências.

## Decisions

- Usar uma composição específica para a rota do Resumo. O layout global reconhece essa rota e não renderiza uma segunda barra acima dela; as demais rotas seguem com o cabeçalho global existente. Isso restringe a mudança ao local pedido e evita duas marcas na tela.
- Extrair os elementos de conta compartilhados (links conforme perfil, sair, tema e menu móvel) em uma peça reutilizável, para o cabeçalho do Resumo e para as demais páginas manterem os mesmos destinos e ações. Alternativa considerada: duplicar esses elementos no Resumo; descartada porque poderia divergir do menu global.
- Compor a peça reutilizável com `Marca`, `AbasResumo` e os controles já existentes no Resumo. Em telas largas, usar uma linha horizontal; em telas menores, permitir que os grupos quebrem dentro do mesmo contorno externo. Não usar rolagem horizontal.
- Manter o estado das abas e filtros na página do Resumo e montá-los num espaço reservado do layout com portal React. O hook do espaço acompanha a inserção do elemento com `useSyncExternalStore`, sem espelhar o estado dos controles no layout.
- Manter sem mudanças os papéis ARIA e o suporte de teclado já oferecidos por `AbasResumo`. Testes Vitest cobrem integração e renderização do layout; conferência visual complementa os testes automatizados.

## Risks / Trade-offs

- [A linha pode ficar apertada em larguras intermediárias] → Ajustar os pontos de quebra e permitir reordenação dos grupos dentro do painel; validar em 390px, largura intermediária e desktop.
- [Uma alteração no layout pode afetar outras rotas ou o menu móvel] → Reutilizar os elementos compartilhados e manter testes de layout para rota do Resumo e rotas secundárias.

## Migration Plan

Sem migração de dados ou dependências. Reverter os componentes de cabeçalho e a composição de layout desfaz a mudança.
