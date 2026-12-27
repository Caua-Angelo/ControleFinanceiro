# Ondas no fundo das telas logadas

## Why

O Cauã testou o fundo Gradient Waves, do React Bits, numa prévia com quatro opções. Em 26/12/2026 ele escolheu manter a aurora no login e usar as "ondas suaves" nas telas de dentro.

## What Changes

- **Telas com o menu:** Resumo, Gerenciar cartões, Imposto de renda e Perfil passam da aurora para ondas em azul e roxo da paleta, nos modos claro e escuro.
- **Demais telas:** login, cadastro, senha, confirmação de e-mail, versão e página não encontrada continuam com a aurora.
- **Mouse:** as ondas acompanham de leve o mouse e sobem no clique fora de botões, links e campos.
- **Aparelho sem placa de vídeo:** as telas de dentro mostram a aurora, como hoje.
- **Aparelho lento:** se as ondas passarem de 40 ms por quadro, elas param e ficam como imagem fixa.
- **Rodapé:** o nome "Octapod" passa de lilás para branco, para continuar legível sobre as ondas.

## Desempenho medido

As ondas são bem mais pesadas que a aurora. Medido com o Lighthouse na nuvem, numa máquina sem placa de vídeo, uma medida por tela (celular / computador):

| Tela | Hoje | Ondas paradas | Com a aurora de reserva |
|---|---|---|---|
| Visão geral | 83 / 99 | 76 / 90 | 83 / 99 |
| Análise | 85 / 99 | 78 / 82 | 84 / 99 |

Nem paradas as ondas passam no mínimo de 95 no computador. Por isso, sem placa de vídeo, fica a aurora.

**Limite desta medida:** se a máquina do CI também não tiver placa de vídeo, o Lighthouse mede a aurora, não as ondas. O custo das ondas precisa ser conferido num computador e num celular de verdade antes do merge.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `animacoes`: fundo das telas logadas, reserva para aparelhos sem placa de vídeo ou lentos, e movimento reduzido.

## Impact

- **Site:** `layout`, um componente novo `FundoOndas` e a cópia do Gradient Waves em `reactBits/`, coberta pela licença que já está lá. Nenhum pacote novo.
- **API e banco:** nada muda.
