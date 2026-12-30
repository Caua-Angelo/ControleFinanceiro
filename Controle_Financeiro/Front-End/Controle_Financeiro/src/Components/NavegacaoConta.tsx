import { useState } from "react";
import { Link } from "react-router-dom";

import { BotaoTema } from "./BotaoTema";
import { limparSessao } from "../Utils/sessao";
import { enviarExclusaoPendente } from "../Utils/exclusaoComDesfazer";

// O logo leva ao Resumo; Transações e Cartões são abertos pelas abas do Resumo.
const DESTINOS = [{ para: "/perfil", rotulo: "Perfil" }];
const DESTINOS_DO_DONO = [{ para: "/versao", rotulo: "Versão" }, ...DESTINOS];

export function NavegacaoConta({ ehDono, className = "" }: { ehDono: boolean; className?: string }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const destinos = ehDono ? DESTINOS_DO_DONO : DESTINOS;

  async function logout() {
    // A exclusão que esperava o "Desfazer" vai antes de o login sumir.
    await enviarExclusaoPendente();
    limparSessao();
    window.location.href = "/login";
  }

  function closeMenu() {
    setMenuOpen(false);
  }

  return (
    <div className={`relative flex items-center gap-2 ${className}`}>
      <div className="hidden items-center gap-2 md:flex">
        {destinos.map((d) => (
          <Link key={d.para} to={d.para} className={menuLink}>
            {d.rotulo}
          </Link>
        ))}

        <button onClick={logout} className={menuLink}>
          Sair
        </button>
      </div>

      <BotaoTema />

      <button onClick={() => setMenuOpen(!menuOpen)} className="alvo-toque px-2 text-2xl text-white md:hidden" aria-label={menuOpen ? "Fechar menu" : "Abrir menu"} aria-expanded={menuOpen}>
        ☰
      </button>

      {menuOpen && (
        <div className="absolute right-3 top-full z-10 mt-2 flex min-w-40 flex-col gap-2 rounded-xl border border-white/20 bg-abismo p-3 shadow-lg md:hidden" data-testid="menu-mobile">
          {destinos.map((d) => (
            <Link key={d.para} to={d.para} onClick={closeMenu} className={menuLink}>
              {d.rotulo}
            </Link>
          ))}

          <button onClick={logout} className={`${menuLink} text-left`}>
            Sair
          </button>
        </div>
      )}
    </div>
  );
}

const menuLink = "flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-white/85 transition hover:bg-tinta hover:text-white";
