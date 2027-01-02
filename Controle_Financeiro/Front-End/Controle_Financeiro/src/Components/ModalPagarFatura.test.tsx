import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import toast from "react-hot-toast";
import { afterEach, describe, expect, it, vi } from "vitest";

import { registrarPagamentoFatura } from "../Services/PagamentoFaturaService";
import { erroDaApi } from "../test/erroDaApi";

import { ModalPagarFatura } from "./ModalPagarFatura";
import { definirValoresVisiveis } from "../Utils/valoresVisiveis";

function abrir({ falta = 1500, onRegistrou = vi.fn().mockResolvedValue(undefined), onFechar = vi.fn() } = {}) {
  render(
    <ModalPagarFatura
      cartaoId={10}
      cartaoNome="Nubank"
      mes="2027-01"
      mesPorExtenso="janeiro de 2027"
      falta={falta}
      hoje="2026-12-28"
      onFechar={onFechar}
      onRegistrou={onRegistrou}
    />,
  );
  return { user: userEvent.setup(), onRegistrou, onFechar };
}

afterEach(() => {
  vi.clearAllMocks();
  vi.restoreAllMocks();
});

describe("ModalPagarFatura", () => {
  it("vem com o que falta e a data de hoje, com o foco no valor, e explica que não vira despesa", () => {
    abrir();

    const janela = screen.getByRole("dialog", { name: "Paguei a fatura Nubank" });
    expect(janela).toHaveAccessibleDescription(/Faltam R\$\s1\.500,00\.$/);
    expect(screen.getByRole("button", { name: "Sobre o pagamento" })).toBeInTheDocument();
    expect(screen.getByLabelText("Valor pago")).toHaveValue("R$ 1.500,00");
    expect(screen.getByLabelText("Valor pago")).toHaveFocus();
    expect(screen.getByLabelText("Dia em que pagou")).toHaveValue("2026-12-28");
  });

  it("registra a fatura inteira antes do vencimento e avisa que o limite foi liberado", async () => {
    vi.mocked(registrarPagamentoFatura).mockResolvedValue({ id: 1, cartaoId: 10, mes: "2027-01-01", valor: 1500, data: "2026-12-28" });
    const sucesso = vi.spyOn(toast, "success");
    const { user, onRegistrou, onFechar } = abrir();

    await user.click(screen.getByRole("button", { name: "Registrar pagamento" }));

    expect(registrarPagamentoFatura).toHaveBeenCalledWith({ cartaoId: 10, mes: "2027-01", valor: 1500, data: "2026-12-28" });
    expect(onRegistrou).toHaveBeenCalled();
    expect(sucesso).toHaveBeenCalledWith("Fatura paga. O limite foi liberado.");
    expect(onFechar).toHaveBeenCalled();
  });

  it("registra uma parte, digitada como no app do banco", async () => {
    vi.mocked(registrarPagamentoFatura).mockResolvedValue({ id: 1, cartaoId: 10, mes: "2027-01-01", valor: 500, data: "2026-12-20" });
    const sucesso = vi.spyOn(toast, "success");
    const { user } = abrir();

    await user.clear(screen.getByLabelText("Valor pago"));
    await user.type(screen.getByLabelText("Valor pago"), "50000");
    await user.clear(screen.getByLabelText("Dia em que pagou"));
    await user.type(screen.getByLabelText("Dia em que pagou"), "2026-12-20");
    await user.click(screen.getByRole("button", { name: "Registrar pagamento" }));

    expect(registrarPagamentoFatura).toHaveBeenCalledWith({ cartaoId: 10, mes: "2027-01", valor: 500, data: "2026-12-20" });
    expect(sucesso).toHaveBeenCalledWith("Pagamento registrado. O limite foi liberado.");
  });

  it("não aceita mais do que falta, zero nem data futura, e marca o campo", async () => {
    const { user } = abrir({ falta: 1000 });
    const valor = screen.getByLabelText("Valor pago");

    await user.clear(valor);
    await user.type(valor, "120000");
    await user.click(screen.getByRole("button", { name: "Registrar pagamento" }));
    expect(valor).toHaveAccessibleDescription(/O valor passa do que falta pagar, R\$\s1\.000,00\./);
    expect(valor).toHaveFocus();

    await user.clear(valor);
    await user.type(valor, "0");
    await user.click(screen.getByRole("button", { name: "Registrar pagamento" }));
    expect(valor).toHaveAccessibleDescription("O valor pago deve ser maior que zero.");

    await user.clear(valor);
    await user.type(valor, "10000");
    await user.clear(screen.getByLabelText("Dia em que pagou"));
    await user.type(screen.getByLabelText("Dia em que pagou"), "2026-12-29");
    await user.click(screen.getByRole("button", { name: "Registrar pagamento" }));
    expect(screen.getByLabelText("Dia em que pagou")).toHaveAccessibleDescription("A data não pode ser depois de hoje.");

    expect(registrarPagamentoFatura).not.toHaveBeenCalled();
  });

  it("mostra a mensagem da API e continua aberta quando o pagamento é recusado", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.mocked(registrarPagamentoFatura).mockRejectedValue(erroDaApi(409, "Você chegou ao limite de 2.000 pagamentos de fatura. Exclua algum para criar outro."));
    const { user, onFechar } = abrir();

    await user.click(screen.getByRole("button", { name: "Registrar pagamento" }));

    expect(screen.getByRole("alert")).toHaveTextContent("Você chegou ao limite de 2.000 pagamentos de fatura. Exclua algum para criar outro.");
    expect(onFechar).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Registrar pagamento" })).toBeEnabled();
  });

  it("pergunta antes de descartar um valor mudado", async () => {
    const { user, onFechar } = abrir();

    await user.type(screen.getByLabelText("Valor pago"), "1");
    await user.click(screen.getByRole("button", { name: "Cancelar" }));

    expect(screen.getByRole("alertdialog", { name: "Descartar o que você digitou?" })).toBeInTheDocument();
    expect(onFechar).not.toHaveBeenCalled();
  });

  it("com o olhinho fechado, esconde o que falta e registra esse valor mesmo assim", async () => {
    act(() => definirValoresVisiveis(false));
    vi.mocked(registrarPagamentoFatura).mockResolvedValue({ id: 1, cartaoId: 10, mes: "2027-01-01", valor: 604.8, data: "2026-12-28" });
    const { user } = abrir({ falta: 604.8 });
    expect(screen.getByRole("dialog").innerHTML).not.toContain("604");

    await user.click(screen.getByRole("button", { name: "Registrar pagamento" }));
    expect(registrarPagamentoFatura).toHaveBeenCalledWith(expect.objectContaining({ valor: 604.8 }));
    act(() => definirValoresVisiveis(true));
  });

  it("com o olhinho fechado, mostra o valor que a pessoa digita", async () => {
    act(() => definirValoresVisiveis(false));
    const { user } = abrir({ falta: 604.8 });
    await user.type(screen.getByLabelText("Valor pago"), "200");

    expect(screen.getByLabelText("Valor pago")).toHaveValue("R$ 2,00");
    act(() => definirValoresVisiveis(true));
  });
});
