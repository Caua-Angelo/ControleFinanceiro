import ReactDOM from "react-dom/client";
import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { TOKEN_FICTICIO } from "../ferramentas/lighthouse/apiFicticia";
import { api } from "../src/Services/ApiService";
import { acompanharTema } from "../src/Utils/tema";
import App from "../src/app";
import "../src/index.css";
import "../src/previa/previa.css";
import { GRUPOS, TODOS, mudar, useEstado, type Ajuste } from "../src/previa/ajustes";
import { dadosDaPrevia } from "./dados";

const dados = dadosDaPrevia(new Date());
localStorage.setItem("token", TOKEN_FICTICIO);
if (!localStorage.getItem("tema")) localStorage.setItem("tema", "escuro");
// Nada sai desta página: as consultas recebem dados inventados e as gravações não guardam nada.
api.defaults.adapter = async (config) => {
  const rota = (config.url ?? "").replace(/^.*\/api/, "").split("?")[0];
  const data = config.method === "get" ? (dados[rota] ?? {}) : rota.includes("login") ? { token: TOKEN_FICTICIO } : {};
  return { data: structuredClone(data), status: 200, statusText: "OK", headers: {}, config };
};

function Chave({ ligada, nome, onTrocar, forte }: { ligada: boolean; nome: string; onTrocar: () => void; forte?: boolean }) {
  return (
    <button type="button" role="switch" aria-checked={ligada} onClick={onTrocar} className={`flex min-h-9 w-full items-center justify-between gap-3 rounded-lg px-2 text-left hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-white ${forte ? "text-sm font-bold" : "text-[13px] text-white/85"}`}>
      <span className="py-1 leading-snug">{nome}</span>
      <span aria-hidden="true" className={`flex h-5 w-9 shrink-0 items-center rounded-full p-0.5 transition ${ligada ? "bg-[#7C5CFF]" : "bg-white/25"}`}>
        <span className={`size-4 rounded-full bg-white transition-transform ${ligada ? "translate-x-4" : ""}`} />
      </span>
    </button>
  );
}

export function Painel() {
  const { ligados, antes } = useEstado();
  const [aberto, setAberto] = useState(() => innerWidth >= 1100);
  const ir = useNavigate();
  const { pathname, search } = useLocation();
  useEffect(() => {
    const sair = () => ir("/login");
    addEventListener("previa-sair", sair);
    return () => removeEventListener("previa-sair", sair);
  }, [ir]);

  function trocar(ids: Ajuste[], ligar: boolean, onde?: string) {
    mudar({ antes: false, ligados: TODOS.filter((a) => (ids.includes(a) ? ligar : ligados.includes(a))) });
    if (pathname !== "/" || search.includes("aba=")) ir("/");
    // Mostra o pedaço da tela que mudou, se ele não estiver à vista.
    if (onde) setTimeout(() => {
      const alvo = document.querySelector(onde);
      const caixa = alvo?.getBoundingClientRect();
      if (alvo && caixa && (caixa.top > innerHeight * 0.7 || caixa.bottom < 120)) scrollTo({ top: Math.max(0, scrollY + caixa.top - 160), behavior: "smooth" });
    }, 80);
  }
  const lado = (ativo: boolean) => `min-h-9 flex-1 rounded-full px-3 text-[13px] font-semibold focus:outline-none focus-visible:ring-2 focus-visible:ring-white ${ativo ? "bg-white text-[#0B1D33]" : "text-white hover:bg-white/15"}`;

  return (
    <aside id="painel-previa" aria-label="Ajustes da prévia" className="fixed right-3 bottom-3 z-[900] w-[330px] max-w-[calc(100vw-1.5rem)] rounded-2xl bg-[#081423] p-2.5 text-white shadow-2xl ring-1 shadow-black/60 ring-white/25">
      <div className="flex items-center gap-2">
        <div role="group" aria-label="Comparar" className="flex flex-1 rounded-full bg-white/10 p-0.5">
          <button type="button" aria-pressed={antes} onClick={() => mudar({ antes: true })} className={lado(antes)}>Como é hoje</button>
          <button type="button" aria-pressed={!antes} onClick={() => mudar({ antes: false })} className={lado(!antes)}>Com ajustes</button>
        </div>
        <button type="button" aria-expanded={aberto} aria-controls="lista-ajustes" onClick={() => setAberto(!aberto)} className="min-h-9 rounded-full px-3 text-[13px] font-semibold ring-1 ring-white/30 hover:bg-white/15 focus:outline-none focus-visible:ring-2 focus-visible:ring-white">
          {aberto ? "Fechar" : "Escolher"}
        </button>
      </div>
      {aberto && (
        <div id="lista-ajustes" className="mt-2 max-h-[42vh] sm:max-h-[min(62vh,640px)] overflow-y-auto overscroll-contain pr-1">
          <div className="flex items-center justify-between gap-2 px-2 pb-1 text-xs text-white/80">
            <span>{ligados.length} de {TODOS.length} ligados</span>
            <span className="flex gap-1">
              <button type="button" onClick={() => trocar(TODOS, true)} className="min-h-8 px-2 font-semibold underline underline-offset-2">Ligar tudo</button>
              <button type="button" onClick={() => trocar(TODOS, false)} className="min-h-8 px-2 font-semibold underline underline-offset-2">Desligar tudo</button>
            </span>
          </div>
          {GRUPOS.map((g) => {
            const ids = g.itens.map((i) => i.id as Ajuste);
            const todos = ids.every((i) => ligados.includes(i));
            return (
              <div key={g.id} role="group" aria-label={g.titulo} className="border-t border-white/15 py-1.5">
                <Chave forte ligada={todos} nome={g.titulo} onTrocar={() => trocar(ids, !todos, g.itens[0].onde)} />
                {g.itens.map((i) => (
                  <Chave key={i.id} ligada={ligados.includes(i.id)} nome={i.nome} onTrocar={() => trocar([i.id], !ligados.includes(i.id), i.onde)} />
                ))}
              </div>
            );
          })}
          <p className="border-t border-white/15 px-2 pt-2 text-xs text-white/75">Os dados são inventados e nada é salvo.</p>
        </div>
      )}
    </aside>
  );
}

acompanharTema();
ReactDOM.createRoot(document.getElementById("root")!).render(<App />);
