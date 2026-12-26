import { ESLint } from "eslint";
import { describe, expect, it } from "vitest";

const eslint = new ESLint();

async function regrasQuebradas(codigo: string, arquivo: string) {
  const [{ messages }] = await eslint.lintText(codigo, { filePath: arquivo });
  return messages.filter(({ severity }) => severity === 2).map(({ ruleId }) => ruleId);
}

const CAMPO_SEM_NOME = "export const Campo = () => (<div><label>Email</label><input /></div>);\n";
const CLIQUE_SEM_TECLADO = "export const Item = () => <div onClick={() => {}}>Abrir</div>;\n";

describe("lint de acessibilidade", () => {
  it("reprova um campo sem nome ligado e um clique sem teclado", async () => {
    expect(await regrasQuebradas(CAMPO_SEM_NOME, "src/Components/Exemplo.tsx")).toContain("jsx-a11y/label-has-associated-control");
    expect(await regrasQuebradas(CLIQUE_SEM_TECLADO, "src/Components/Exemplo.tsx")).toContain("jsx-a11y/click-events-have-key-events");
  });

  it("no código do React Bits só três regras ficam desligadas", async () => {
    expect(await regrasQuebradas(CLIQUE_SEM_TECLADO, "src/Components/reactBits/Exemplo.tsx")).toEqual([]);
    expect(await regrasQuebradas(CAMPO_SEM_NOME, "src/Components/reactBits/Exemplo.tsx")).toContain("jsx-a11y/label-has-associated-control");
  });
});
