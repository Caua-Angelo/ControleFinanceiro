import { render, screen, within } from "@testing-library/react";
import { expect, it } from "vitest";

import { TelaCentral } from "./TelaCentral";

it("marca o conteúdo principal uma vez, com a apresentação e o formulário dentro", () => {
  render(
    <TelaCentral tentaculos="esquerda" apresentacao={<p>Frase</p>}>
      <form aria-label="Entrar" />
    </TelaCentral>,
  );

  // getByRole falha se houver mais de um.
  const principal = within(screen.getByRole("main"));
  expect(principal.getByText("Frase")).toBeInTheDocument();
  expect(principal.getByRole("form", { name: "Entrar" })).toBeInTheDocument();
});
