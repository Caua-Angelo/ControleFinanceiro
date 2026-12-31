import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

/** Cada cor tem o tom do modo claro e o do escuro, para a linha e para o número em destaque. */
const CORES = [
  { id: "hoje", nome: "Vermelho (hoje)", claro: ["#C93A3A", "#C93A3A"], escuro: ["#F98585", "#FFB8B8"] },
  { id: "suave", nome: "Vermelho suave", claro: ["#B5524F", "#A34441"], escuro: ["#E39C9C", "#F0BDBD"] },
  { id: "roxo", nome: "Roxo da marca", claro: ["#6D4AFF", "#5A38E6"], escuro: ["#A794FF", "#D0C5FF"] },
  { id: "rosa", nome: "Rosa", claro: ["#C2418C", "#AB3378"], escuro: ["#F07FBC", "#FFB9DD"] },
  { id: "laranja", nome: "Laranja", claro: ["#C46A12", "#9A5200"], escuro: ["#EDA04F", "#FFCB94"] },
  { id: "amarelo", nome: "Amarelo", claro: ["#A67C00", "#7F5F00"], escuro: ["#F2CC5B", "#FBE19A"] },
  { id: "turquesa", nome: "Turquesa", claro: ["#0E8F80", "#0B756A"], escuro: ["#2CC4AE", "#86E5D7"] },
  { id: "cinza", nome: "Cinza neutro", claro: ["#4A5D73", "#4A5D73"], escuro: ["#C6D4E4", "#E9EFF6"] },
];
const CHAVE = "previa-cor-gastos";
const ALVO = '[data-testid="linha-dos-gastos"]';

const estilo = document.createElement("style");
document.head.append(estilo);
function aplicar(id: string) {
  const { claro, escuro } = CORES.find((c) => c.id === id)!;
  const regra = ([linha, texto]: string[]) => `${ALVO} { --color-barra-despesa: ${linha}; --text-color-despesa: ${texto}; }`;
  estilo.textContent = `html ${regra(claro)}\nhtml[data-tema="escuro"] ${regra(escuro)}`;
}
function guardada() {
  try {
    const id = localStorage.getItem(CHAVE);
    if (CORES.some((c) => c.id === id)) return id!;
  } catch { /* vale a primeira sugestão */ }
  return "roxo";
}

export function PainelCores() {
  const [cor, setCor] = useState(guardada);
  const ir = useNavigate();
  const { pathname, search } = useLocation();
  useEffect(() => {
    const sair = () => ir("/login");
    addEventListener("previa-sair", sair);
    return () => removeEventListener("previa-sair", sair);
  }, [ir]);
  useEffect(() => aplicar(cor), [cor]);

  function escolher(id: string) {
    setCor(id);
    try { localStorage.setItem(CHAVE, id); } catch { /* só não guarda */ }
    if (pathname !== "/" || search.includes("aba=")) ir("/");
    setTimeout(() => {
      const caixa = document.querySelector(ALVO)?.getBoundingClientRect();
      const painel = document.getElementById("painel-previa")!.getBoundingClientRect();
      if (caixa && (caixa.top < 130 || caixa.bottom > painel.top)) scrollTo({ top: Math.max(0, scrollY + caixa.top - 150), behavior: "smooth" });
    }, 80);
  }

  return (
    <aside id="painel-previa" aria-label="Cores do gráfico" className="fixed right-3 bottom-3 z-[900] w-[350px] max-w-[calc(100vw-1.5rem)] rounded-2xl bg-[#081423] p-3 text-white shadow-2xl ring-1 shadow-black/60 ring-white/25">
      <p id="titulo-cores" className="px-1 text-sm font-bold">Cor de "Gastos por mês"</p>
      <div role="group" aria-labelledby="titulo-cores" className="mt-2 grid grid-cols-2 gap-1">
        {CORES.map((c) => (
          <button key={c.id} type="button" aria-pressed={cor === c.id} onClick={() => escolher(c.id)} className={`flex min-h-10 items-center gap-2 rounded-lg px-2 text-left text-[13px] font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-white ${cor === c.id ? "bg-white text-[#0B1D33]" : "hover:bg-white/10"}`}>
            <span aria-hidden="true" className="flex shrink-0 overflow-hidden rounded-full ring-1 ring-black/20">
              <span className="h-5 w-2.5" style={{ background: c.escuro[0] }} />
              <span className="h-5 w-2.5" style={{ background: c.claro[0] }} />
            </span>
            {c.nome}
          </button>
        ))}
      </div>
      <p className="mt-2 px-1 text-xs text-white/75">Cada bolinha mostra o tom do modo escuro e o do claro. Os dados são inventados.</p>
    </aside>
  );
}
