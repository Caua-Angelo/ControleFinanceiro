import { describe, expect, it } from "vitest";

import { lerArquivo } from "./test/arquivos";

describe("rota da prévia de animações", () => {
  it("só registra a rota local quando a aplicação está em desenvolvimento", () => {
    const app = lerArquivo("src/App.tsx");

    expect(app).toMatch(/const PrevisualizacaoAnimacoesBarraPage = import\.meta\.env\.DEV\s*\?/);
    expect(app).toContain('<Route path="/dev/animacoes-barra" element={<PrevisualizacaoAnimacoesBarraPage />} />');
  });
});
