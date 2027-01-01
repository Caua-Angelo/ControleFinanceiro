import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { lerVoltaDoGoogle } from "../Utils/loginGoogle";
import { BotaoGoogle } from "./BotaoGoogle";

afterEach(() => vi.unstubAllEnvs());

describe("BotaoGoogle", () => {
  it("não aparece sem a configuração do Google", () => {
    vi.stubEnv("VITE_GOOGLE_CLIENT_ID", "");
    const { container } = render(<BotaoGoogle />);
    expect(container).toBeEmptyDOMElement();
  });

  it.each([true, false])("leva ao Google e lembra manter conectado = %s", async (manter) => {
    vi.stubEnv("VITE_GOOGLE_CLIENT_ID", "cliente-1");
    const irPara = vi.fn<(endereco: string) => void>();
    render(<BotaoGoogle manterConectado={manter} irPara={irPara} />);

    await userEvent.click(screen.getByRole("button", { name: "Continuar com o Google" }));

    await waitFor(() => expect(irPara).toHaveBeenCalledOnce());
    const ida = new URL(irPara.mock.calls[0][0]);
    expect(ida.searchParams.get("client_id")).toBe("cliente-1");
    expect(lerVoltaDoGoogle(`?code=a&state=${ida.searchParams.get("state")}`)?.manterConectado).toBe(manter);
  });
});
