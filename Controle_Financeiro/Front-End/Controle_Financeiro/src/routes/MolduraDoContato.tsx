import { Outlet } from "react-router-dom";

import Layout from "../Components/layout";
import { PaginaAberta } from "../Components/PaginaAberta";
import { useEmailPendente } from "../Utils/emailPendente";
import { contaAberta } from "../Utils/token";

/** O contato abre para todos: com o cabeçalho do site para quem está na conta e com o das páginas abertas para os outros. */
export function MolduraDoContato() {
  // Com o e-mail por confirmar, a API recusa as consultas do cabeçalho do site.
  const emailPendente = useEmailPendente();
  if (contaAberta() !== null && !emailPendente) return <Layout />;

  return (
    <PaginaAberta>
      <main className="flex-1 p-4 md:p-6">
        <Outlet />
      </main>
    </PaginaAberta>
  );
}
