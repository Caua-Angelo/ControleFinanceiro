import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import "dayjs/locale/pt-br";
import dayjs from "dayjs";
import { MesesDoGrafico } from "./MesesDoGrafico";
import { opacidadeDoMes } from "../Utils/opacidadeDoMes";

dayjs.locale("pt-br");

describe("MesesDoGrafico", () => {
  it("tem um botão por mês, marca o escolhido e avisa o mês ao apertar Enter", async () => {
    const onEscolher = vi.fn();
    const user = userEvent.setup();
    render(
      <MesesDoGrafico
        rotulo="Escolher mês"
        meses={[{ chave: "2026-11" }, { chave: "2026-12" }]}
        selecionado="2026-12"
        onEscolher={onEscolher}
      />,
    );

    expect(screen.getByRole("group", { name: "Escolher mês" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Ver dezembro de 2026" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "Ver novembro de 2026" })).toHaveAttribute("aria-pressed", "false");

    screen.getByRole("button", { name: "Ver novembro de 2026" }).focus();
    await user.keyboard("{Enter}");
    expect(onEscolher).toHaveBeenCalledWith("2026-11");
  });

  it("desabilita o mês que não pode ser escolhido", () => {
    render(<MesesDoGrafico rotulo="Escolher mês" meses={[{ chave: "2027-04", disponivel: false }]} selecionado="2026-12" onEscolher={vi.fn()} />);

    expect(screen.getByRole("button", { name: "Ver abril de 2027" })).toBeDisabled();
  });

  it("fica escondido até receber foco pelo teclado", () => {
    render(<MesesDoGrafico rotulo="Escolher mês" meses={[{ chave: "2026-12" }]} selecionado="2026-12" onEscolher={vi.fn()} />);

    expect(screen.getByRole("group", { name: "Escolher mês" })).toHaveClass("sr-only", "focus-within:not-sr-only");
  });
});

describe("opacidadeDoMes", () => {
  it("deixa todas as colunas cheias sem mês escolhido e apaga as outras quando há um", () => {
    expect(opacidadeDoMes("2026-11", null)).toBe(1);
    expect(opacidadeDoMes("2026-12", "2026-12")).toBe(1);
    expect(opacidadeDoMes("2026-11", "2026-12")).toBe(0.4);
  });
});
