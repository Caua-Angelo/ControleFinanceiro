/** Um ponto da curva: `mes` é a posição do mês, `y` a distância do topo em px e `texto` o número dele. */
export interface PontoDaCurva {
  mes: number;
  y: number;
  texto: string;
  /** Pede para o número ficar sempre visível. Os outros só aparecem ao passar o mouse. */
  destaque: boolean;
}

export interface RotuloDaCurva {
  /** Quantos px o número sobe além do lugar dele, logo acima do ponto. */
  subir: number;
  /** Falso quando o número só aparece ao passar o mouse. */
  fixo: boolean;
}

interface Caixa {
  esquerda: number;
  direita: number;
  topo: number;
  base: number;
}

/** Largura do gráfico no celular, onde os números de meses vizinhos ficam mais apertados. */
const LARGURA = 290;
const LARGURA_DO_CARACTERE = 8;
const ALTURA_DO_ROTULO = 20;
/** Do centro do ponto até a base do número. */
const DISTANCIA = 10;
const RAIO_DO_PONTO = 9;
/** Mais longe que isto, o número pareceria de outro ponto. */
const SUBIDA_MAXIMA = 2 * ALTURA_DO_ROTULO + DISTANCIA;

const batem = (a: Caixa, b: Caixa) => a.esquerda < b.direita && b.esquerda < a.direita && a.topo < b.base && b.topo < a.base;

/**
 * Põe cada número em cima do ponto dele. Se ali já houver outro número ou ponto, ele sobe até ficar livre; se
 * precisar subir demais, só aparece ao passar o mouse. O último mês escolhe primeiro e sempre fica escrito.
 */
export function posicionarRotulos(pontos: PontoDaCurva[], meses: number, largura = LARGURA): RotuloDaCurva[] {
  const centro = (ponto: PontoDaCurva) => (ponto.mes * largura) / meses;

  const bolinha = (ponto: PontoDaCurva): Caixa => ({
    esquerda: centro(ponto) - RAIO_DO_PONTO,
    direita: centro(ponto) + RAIO_DO_PONTO,
    topo: ponto.y - RAIO_DO_PONTO,
    base: ponto.y + RAIO_DO_PONTO,
  });

  const caixaDoRotulo = (ponto: PontoDaCurva, subir: number): Caixa => {
    const meiaLargura = (ponto.texto.length * LARGURA_DO_CARACTERE) / 2;
    const base = ponto.y - DISTANCIA - subir;
    return { esquerda: centro(ponto) - meiaLargura, direita: centro(ponto) + meiaLargura, topo: base - ALTURA_DO_ROTULO, base };
  };

  const subirAteFicarLivre = (ponto: PontoDaCurva, obstaculos: Caixa[]): number => {
    let subir = 0;
    for (;;) {
      const caixa = caixaDoRotulo(ponto, subir);
      const obstaculo = obstaculos.find((outra) => batem(caixa, outra));
      if (!obstaculo) return subir;
      subir += caixa.base - obstaculo.topo;
    }
  };

  // Do último mês para o primeiro. No mesmo mês, o ponto de baixo antes: assim os números empilham na ordem dos pontos.
  const ordem = [...pontos].sort((a, b) => b.mes - a.mes || b.y - a.y);
  const ultimoMes = meses - 1;
  const rotulos = new Map<PontoDaCurva, RotuloDaCurva>();
  const escritos: { mes: number; caixa: Caixa }[] = [];

  for (const ponto of ordem.filter(({ destaque }) => destaque)) {
    const vizinhoDoMes = pontos.filter((outro) => outro !== ponto && outro.mes === ponto.mes && outro.destaque && !(rotulos.get(outro)?.fixo === false));
    const subir = subirAteFicarLivre(ponto, [...escritos.map(({ caixa }) => caixa), ...vizinhoDoMes.map(bolinha)]);
    const cobreEscrito = escritos.some(({ mes, caixa }) => mes !== ponto.mes && batem(bolinha(ponto), caixa));
    const fixo = ponto.mes === ultimoMes || (subir <= SUBIDA_MAXIMA && !cobreEscrito);
    rotulos.set(ponto, { subir, fixo });
    if (fixo) escritos.push({ mes: ponto.mes, caixa: bolinha(ponto) }, { mes: ponto.mes, caixa: caixaDoRotulo(ponto, subir) });
  }

  // Os números do mouse só dividem o espaço com os do próprio mês.
  for (const ponto of ordem.filter((candidato) => !rotulos.get(candidato)?.fixo)) {
    const doMes = pontos.filter((outro) => outro !== ponto && outro.mes === ponto.mes);
    const numeros = doMes.flatMap((outro) => (rotulos.has(outro) ? [caixaDoRotulo(outro, rotulos.get(outro)!.subir)] : []));
    rotulos.set(ponto, { subir: subirAteFicarLivre(ponto, [...doMes.map(bolinha), ...numeros]), fixo: false });
  }

  return pontos.map((ponto) => rotulos.get(ponto)!);
}
