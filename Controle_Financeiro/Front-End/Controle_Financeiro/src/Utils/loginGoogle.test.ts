import { createHash } from "node:crypto";
import { beforeEach, describe, expect, it } from "vitest";
import { esquecerIdaAoGoogle, lerVoltaDoGoogle, prepararIdaAoGoogle } from "./loginGoogle";

beforeEach(() => sessionStorage.clear());

describe("loginGoogle", () => {
  it("pede ao Google só a identificação, o nome e o e-mail, e volta para este site", async () => {
    const endereco = new URL(await prepararIdaAoGoogle("cliente-1", false));

    expect(endereco.origin + endereco.pathname).toBe("https://accounts.google.com/o/oauth2/v2/auth");
    const dados = Object.fromEntries(endereco.searchParams);
    expect(dados).toMatchObject({
      client_id: "cliente-1",
      redirect_uri: `${window.location.origin}/entrar-google`,
      response_type: "code",
      scope: "openid email profile",
      code_challenge_method: "S256",
    });
  });

  it("devolve os segredos do pedido, e o verificador só viaja como resumo", async () => {
    const ida = new URL(await prepararIdaAoGoogle("c", true)).searchParams;

    const volta = lerVoltaDoGoogle(`?code=abc&state=${ida.get("state")}`)!;

    expect(volta).toMatchObject({ codigo: "abc", nonce: ida.get("nonce"), site: window.location.origin, manterConectado: true });
    expect(createHash("sha256").update(volta.verificador).digest("base64url")).toBe(ida.get("code_challenge"));
    expect(ida.toString()).not.toContain(volta.verificador);
  });

  it("recusa volta sem pedido, de outro pedido, sem código ou repetida", async () => {
    expect(lerVoltaDoGoogle("?code=abc&state=x")).toBeNull();
    expect(lerVoltaDoGoogle("?code=abc")).toBeNull();

    const state = new URL(await prepararIdaAoGoogle("c", false)).searchParams.get("state");
    expect(lerVoltaDoGoogle("?code=abc&state=outro")).toBeNull();
    expect(lerVoltaDoGoogle("?code=abc")).toBeNull();
    expect(lerVoltaDoGoogle(`?error=access_denied&state=${state}`)).toBeNull();

    esquecerIdaAoGoogle();
    expect(lerVoltaDoGoogle(`?code=abc&state=${state}`)).toBeNull();
  });
});
