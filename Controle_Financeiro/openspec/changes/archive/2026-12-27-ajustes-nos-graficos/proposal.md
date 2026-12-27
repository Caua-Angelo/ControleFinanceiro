# Ajustes nos gráficos da Análise e dos Cartões

## Why

- No gráfico do topo da Análise, o número de um ponto perto do zero era escrito em cima do nome do mês. No celular, com 12 meses, os números de meses vizinhos também podiam se cobrir.
- Os testes não pegaram: o Vitest usa um navegador simulado, que não calcula posições na tela, e as prévias não tinham mês zerado. O WAVE e o Lighthouse não acusam texto sobre texto.
- Em "No que você gasta", o círculo de cada ícone tinha uma cor bem mais apagada que a fatia, e a rosca não dizia de qual categoria era cada fatia.
- Em "Fatura total por mês", passar o mouse num mês desenhava um retângulo claro na coluna inteira.

## What Changes

- O número fica sempre em cima da bolinha. Se ali já houver outro número ou bolinha, ele sobe; se não couber perto, aparece só ao passar o mouse. O último mês sempre fica escrito.
- O círculo do ícone usa a mesma cor da fatia, nos modos claro e escuro.
- Passar o mouse ou tocar numa fatia mostra no centro da rosca o nome e a % dela e apaga as outras. Vale também para "No que você investe".
- O gráfico dos cartões mostra só a dica com o valor, sem o retângulo.
- O CI abre a Análise num navegador de verdade, no celular e no computador, com 3, 6 e 12 meses, e reprova se um número cobrir outro, um mês ou uma bolinha.

## Impact

- Só o site. Sem mudança na API nem no banco.
- `puppeteer-core` e `chrome-launcher`, que já vêm com o Lighthouse, passam a constar como dependências de desenvolvimento.
