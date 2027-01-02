import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";

import { ErroAoEnviar } from "./ErroAoEnviar";

it("mostra o motivo numa caixa lida pelo leitor de tela e some sem erro", () => {
  const { rerender } = render(<ErroAoEnviar mensagem="E-mail ou senha incorretos." />);
  expect(screen.getByRole("alert")).toHaveTextContent("E-mail ou senha incorretos.");

  rerender(<ErroAoEnviar mensagem={null} />);
  expect(screen.queryByRole("alert")).not.toBeInTheDocument();
});
