import { Outlet } from "react-router-dom";

import Layout from "../Components/layout";
import { PaginaAberta } from "../Components/PaginaAberta";
import { useComMenu } from "../Utils/useComMenu";

/** O contato e a política de privacidade abrem para todos: com o menu do site para quem está na conta e com o cabeçalho das páginas abertas para os outros. */
export function MolduraAberta() {
  if (useComMenu()) return <Layout />;

  return (
    <PaginaAberta>
      <main className="flex-1 bg-superficie p-4 pb-12 md:p-6 md:pb-12">
        <Outlet />
      </main>
    </PaginaAberta>
  );
}
