import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { AvisoDesfazer } from "./AvisoDesfazer";

describe("AvisoDesfazer", () => {
  it("mostra o texto e chama onDesfazer pelo botão", async () => {
    const onDesfazer = vi.fn();
    render(<AvisoDesfazer texto="Transação excluída." onDesfazer={onDesfazer} />);

    expect(screen.getByText("Transação excluída.")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Desfazer" }));
    expect(onDesfazer).toHaveBeenCalledOnce();
  });
});
