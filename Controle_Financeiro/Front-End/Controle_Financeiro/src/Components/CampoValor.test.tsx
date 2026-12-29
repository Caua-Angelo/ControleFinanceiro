import { useState } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { lerValor } from "../Utils/lerValor";
import { definirMoeda } from "../Utils/moeda";
import { CampoValor } from "./CampoValor";

function Tela({ inicial = "" }: { inicial?: string }) {
  const [valor, setValor] = useState(inicial);
  return (
    <>
      <label htmlFor="valor">Valor</label>
      <CampoValor id="valor" valor={valor} onMudar={setValor} />
      <output>{String(lerValor(valor))}</output>
    </>
  );
}

const campo = () => screen.getByLabelText("Valor");

describe("CampoValor", () => {
  it("os dois últimos algarismos são os centavos", async () => {
    render(<Tela />);
    await userEvent.type(campo(), "1234567");
    expect(campo()).toHaveValue("R$ 12.345,67");
    expect(screen.getByRole("status")).toHaveTextContent("12345.67");
  });

  it("apagar tira o último algarismo, e tudo apagado deixa o campo vazio", async () => {
    render(<Tela inicial="123,45" />);
    await userEvent.type(campo(), "{Backspace}");
    expect(campo()).toHaveValue("R$ 12,34");
    await userEvent.clear(campo());
    expect(campo()).toHaveValue("");
  });

  it.each([
    ["1.200,50", "R$ 1.200,50"],
    ["1200,50", "R$ 1.200,50"],
    ["1200.50", "R$ 1.200,50"],
    ["1200", "R$ 1.200,00"],
    ["R$ 99,90", "R$ 99,90"],
  ])("lê o valor colado %s como está escrito", async (colado, mostrado) => {
    render(<Tela />);
    await userEvent.click(campo());
    await userEvent.paste(colado);
    expect(campo()).toHaveValue(mostrado);
  });

  it("ignora letras e sinais, e para em 999.999.999,99", async () => {
    render(<Tela />);
    await userEvent.type(campo(), "a-1b2");
    expect(campo()).toHaveValue("R$ 0,12");
    await userEvent.clear(campo());
    await userEvent.type(campo(), "9999999999999");
    expect(campo()).toHaveValue("R$ 999.999.999,99");
  });

  it("mostra o símbolo da moeda da conta e lê o valor colado com ele", async () => {
    definirMoeda("EUR");
    render(<Tela />);
    expect(campo()).toHaveAttribute("placeholder", "€ 0,00");

    await userEvent.type(campo(), "123456");
    expect(campo()).toHaveValue("€ 1.234,56");
    expect(screen.getByRole("status")).toHaveTextContent("1234.56");

    await userEvent.clear(campo());
    await userEvent.paste("US$ 99,90");
    expect(campo()).toHaveValue("€ 99,90");
  });

  it("abre o teclado numérico no celular", () => {
    render(<Tela />);
    expect(campo()).toHaveAttribute("inputmode", "numeric");
  });
});
