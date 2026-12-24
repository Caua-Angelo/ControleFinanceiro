import { ErroExtrato, lerValor, montarData, type Extrato, type LinhaArquivo } from "./extrato";

/** Nomes de coluna já sem acento, em minúsculas e sem "(R$)". */
const COLUNAS = {
  data: ["data", "date", "data lancamento", "data do lancamento", "data da compra", "data de compra", "data movimento", "data mov.", "data transacao", "data da transacao"],
  descricao: ["descricao", "description", "title", "historico", "lancamento", "estabelecimento", "descricao do lancamento", "memo"],
  valor: ["valor", "amount", "value", "valor em r$", "valor lancamento", "valor do lancamento"],
  credito: ["credito", "entrada", "entradas"],
  debito: ["debito", "saida", "saidas"],
  codigo: ["identificador", "id", "identifier"],
};
type Coluna = keyof typeof COLUNAS;

/** Antes do cabeçalho pode haver linhas com o nome e o período. */
const LINHAS_ATE_O_CABECALHO = 20;

export function lerCsv(texto: string): Extrato {
  for (const separador of [";", ",", "\t"]) {
    const tabela = separarCampos(texto.replace(/^\uFEFF/, ""), separador);
    const inicio = tabela.slice(0, LINHAS_ATE_O_CABECALHO).findIndex((linha) => colunasDe(linha) !== null);
    if (inicio >= 0) return lerTabela(colunasDe(tabela[inicio])!, tabela[inicio], tabela.slice(inicio + 1));
  }
  throw new ErroExtrato("Não reconheci as colunas de data, descrição e valor deste arquivo. Se o seu banco tiver a opção OFX, use esse formato.");
}

function lerTabela(colunas: Record<Coluna, number>, cabecalho: string[], tabela: string[][]): Extrato {
  let ignoradas = 0;
  const linhas = tabela.flatMap((campos): LinhaArquivo[] => {
    const texto = (coluna: Coluna) => campos[colunas[coluna]]?.trim() ?? "";
    const data = lerDataCsv(texto("data"));
    const valor = colunas.valor >= 0 ? lerValor(texto("valor")) : lerCreditoOuDebito(texto("credito"), texto("debito"));
    if (!data || !valor) {
      ignoradas++;
      return [];
    }
    return [{ data, descricao: texto("descricao"), valor, codigo: texto("codigo"), conta: "" }];
  });

  // Estas três colunas, em inglês, são da fatura do Nubank. O extrato da conta dele vem em português.
  const cartao = ["date", "title", "amount"].every((nome) => cabecalho.map(normalizar).includes(nome));
  return { formato: "csv", cartao, linhas, ignoradas };
}

function colunasDe(linha: string[]): Record<Coluna, number> | null {
  const nomes = linha.map(normalizar);
  // Segue a ordem da lista: com "Data" e "Data da compra" no mesmo arquivo, vale a primeira.
  const posicao = (coluna: Coluna) => COLUNAS[coluna].map((nome) => nomes.indexOf(nome)).find((indice) => indice >= 0) ?? -1;
  const colunas = Object.fromEntries((Object.keys(COLUNAS) as Coluna[]).map((coluna) => [coluna, posicao(coluna)])) as Record<Coluna, number>;

  const temValor = colunas.valor >= 0 || (colunas.credito >= 0 && colunas.debito >= 0);
  return colunas.data >= 0 && colunas.descricao >= 0 && temValor ? colunas : null;
}

function normalizar(nome: string) {
  return nome
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/\(r\$\)/, "")
    .trim();
}

function lerCreditoOuDebito(credito: string, debito: string) {
  const entrada = lerValor(credito);
  if (entrada) return Math.abs(entrada);
  const saida = lerValor(debito);
  return saida && -Math.abs(saida);
}

function lerDataCsv(texto: string) {
  const iso = /^(\d{4})-(\d{2})-(\d{2})/.exec(texto);
  if (iso) return montarData(iso[1], iso[2], iso[3]);
  const brasileira = /^(\d{1,2})\/(\d{1,2})\/(\d{4}|\d{2})\b/.exec(texto);
  return brasileira && montarData(brasileira[3].padStart(4, "20"), brasileira[2], brasileira[1]);
}

/** Separa linhas e campos, respeitando aspas: dentro delas pode haver separador, quebra de linha e aspas dobradas. */
function separarCampos(texto: string, separador: string): string[][] {
  const tabela: string[][] = [];
  let linha: string[] = [];
  let campo = "";
  let entreAspas = false;

  const fecharLinha = () => {
    linha.push(campo);
    if (linha.some((valor) => valor.trim())) tabela.push(linha);
    linha = [];
    campo = "";
  };

  for (let i = 0; i < texto.length; i++) {
    const letra = texto[i];
    if (entreAspas) {
      if (letra !== '"') campo += letra;
      else if (texto[i + 1] === '"') campo += texto[++i];
      else entreAspas = false;
    } else if (letra === '"' && !campo.trim()) {
      campo = "";
      entreAspas = true;
    } else if (letra === separador) {
      linha.push(campo);
      campo = "";
    } else if (letra === "\n" || letra === "\r") {
      fecharLinha();
    } else {
      campo += letra;
    }
  }
  fecharLinha();
  return tabela;
}
