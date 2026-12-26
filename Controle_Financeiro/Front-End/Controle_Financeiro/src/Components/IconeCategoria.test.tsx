import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { IconeCategoria } from "./IconeCategoria";

const COM_DESENHO = [
  "Assinaturas", "Carro e moto", "Casa e eletrônicos", "Contas da casa", "Cuidados pessoais", "Educação", "Empréstimos e dívidas",
  "Família e filhos", "Impostos e tarifas", "Lazer", "Mercado", "Moradia", "Pets", "Presentes e doações", "Restaurantes e delivery",
  "Roupas e acessórios", "Saúde", "Transporte", "Viagens",
  "Ações e fundos", "Criptomoedas", "Previdência", "Renda fixa", "Reserva de emergência",
];
const desenho = (nome: string) => render(<IconeCategoria nome={nome} />).container.querySelector("path")!.getAttribute("d")!;

describe("IconeCategoria", () => {
  it("tem um desenho diferente para cada categoria fixa", () => {
    const desenhos = [...COM_DESENHO, "Outros"].map(desenho);
    expect(new Set(desenhos).size).toBe(COM_DESENHO.length + 1);
  });

  it.each(["Outros", "Outros investimentos", "Outras", "Carregando...", "Categoria nova"])("usa os três pontinhos em %s", (nome) => {
    expect(desenho(nome)).toBe("M6 12h.01M12 12h.01M18 12h.01");
  });

  it("fica escondido do leitor de tela", () => {
    const { container } = render(<IconeCategoria nome="Lazer" />);
    expect(container.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
  });
});
