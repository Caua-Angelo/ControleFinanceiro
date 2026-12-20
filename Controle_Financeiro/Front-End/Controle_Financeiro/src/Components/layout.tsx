import { Link, Outlet } from "react-router-dom";
import { useState } from "react";

import category from "../assets/category.png";
import Finance from "../assets/finance.png";
import transaction from "../assets/transaction.png";
import creditCard from "../assets/credit-card.png";
import { Marca } from "./Marca";
import { NOME_MARCA } from "../theme/marca";

const destinos = [
  { para: "/", rotulo: "Resumo", icone: Finance },
  { para: "/categoria", rotulo: "Categorias", icone: category },
  { para: "/transacao", rotulo: "Transações", icone: transaction },
  { para: "/cartao", rotulo: "Cartões", icone: creditCard },
];

export default function Layout() {
  const [menuOpen, setMenuOpen] = useState(false);

  function logout() {
    localStorage.removeItem("token");
    window.location.href = "/login";
  }

  function closeMenu() {
    setMenuOpen(false);
  }

  return (
    <div className="min-h-screen w-full flex flex-col bg-oceano">
      {/* Navbar */}
      <header className="sticky top-0 z-50 bg-abismo border-b border-white/10 shadow-md">
        <nav className="px-4 md:px-8 py-3">
          <div className="flex items-center justify-between">
            {/* Logo / Nome */}
            <Link to="/" onClick={closeMenu} className="text-white">
              <Marca />
            </Link>

            {/* Menu desktop */}
            <div className="hidden md:flex items-center gap-2">
              {destinos.map((d) => (
                <Link key={d.para} to={d.para} className={menuLink}>
                  <img src={d.icone} alt="" className="w-6 h-6" />
                  {d.rotulo}
                </Link>
              ))}

              <button onClick={logout} className={`${menuLink} ml-2`}>
                Sair
              </button>
            </div>

            {/* Botão mobile */}
            <button onClick={() => setMenuOpen(!menuOpen)} className="md:hidden text-white text-2xl px-2" aria-label="Abrir menu">
              ☰
            </button>
          </div>

          {/* Menu mobile */}
          {menuOpen && (
            <div className="md:hidden mt-4 flex flex-col gap-2 border-t border-white/20 pt-3" data-testid="menu-mobile">
              {destinos.map((d) => (
                <Link key={d.para} to={d.para} onClick={closeMenu} className={menuLink}>
                  <img src={d.icone} alt="" className="w-6 h-6" />
                  {d.rotulo}
                </Link>
              ))}

              <button onClick={logout} className={`${menuLink} text-left`}>
                Sair
              </button>
            </div>
          )}
        </nav>
      </header>

      {/* Conteúdo */}
      <main className="flex-1 p-4 md:p-6">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="h-10 text-tinta-clara flex items-center justify-center text-sm">{NOME_MARCA}</footer>
    </div>
  );
}

const menuLink = "flex items-center gap-2 px-3 py-2 rounded-lg text-white hover:bg-oceano transition-colors";
