import { render, screen } from "@testing-library/react";
import { Outlet, useLocation } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";

import App from "./app";

// Só as rotas importam aqui: o layout vira um Outlet e o Resumo mostra o endereço em que abriu.
vi.mock("./Components/layout.tsx", () => ({ default: () => <Outlet /> }));
vi.mock("./Pages/index.tsx", () => ({
  default: function ResumoFalso() {
    const local = useLocation();
    return <p data-testid="resumo">{local.pathname + local.search}</p>;
  },
}));

afterEach(() => {
  localStorage.clear();
  window.history.pushState({}, "", "/");
});

describe("App: endereço antigo de transações", () => {
  it("/transacao abre a aba Transações do Resumo", async () => {
    localStorage.setItem("token", "token-de-teste");
    window.history.pushState({}, "", "/transacao");

    render(<App />);

    expect(await screen.findByTestId("resumo")).toHaveTextContent("/?aba=transacoes");
    expect(window.location.pathname + window.location.search).toBe("/?aba=transacoes");
  });

  it("/transacao?lista=parceladas mantém a lista Parceladas", async () => {
    localStorage.setItem("token", "token-de-teste");
    window.history.pushState({}, "", "/transacao?lista=parceladas");

    render(<App />);

    expect(await screen.findByTestId("resumo")).toHaveTextContent("/?aba=transacoes&lista=parceladas");
  });
});
