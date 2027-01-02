import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { expect, it, vi } from "vitest";
import { MolduraAberta } from "../routes/MolduraAberta";
import { entrarNaConta } from "../test/sessao";
import { PrivacidadePage } from "./PrivacidadePage";

vi.mock("../Services/UsuarioService", () => ({ getUsuarioLogado: vi.fn().mockResolvedValue({ id: 1, nome: "Ana", dataNascimento: null, email: "ana@teste.com", emailConfirmado: true }) }));

const naMoldura = () =>
  render(
    <MemoryRouter initialEntries={["/privacidade"]}>
      <Routes>
        <Route element={<MolduraAberta />}>
          <Route path="/privacidade" element={<PrivacidadePage />} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );

it("com a conta aberta, tem o menu do site e Voltar", () => {
  entrarNaConta("1");
  naMoldura();

  expect(screen.getByRole("button", { name: "Voltar" })).toBeInTheDocument();
  expect(screen.getAllByRole("link", { name: "Transações" }).length).toBeGreaterThan(0);
  expect(screen.queryByRole("link", { name: "Criar conta" })).not.toBeInTheDocument();
  localStorage.clear();
});

it("sem login, tem Entrar e Criar conta no topo, sem Voltar", () => {
  localStorage.clear();
  naMoldura();

  expect(screen.getByRole("link", { name: "Entrar" })).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Criar conta" })).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Voltar" })).not.toBeInTheDocument();
});

it("abre sem login e diz o que é guardado, com quem, por quanto tempo e o contato", () => {
  localStorage.clear();
  render(
    <MemoryRouter>
      <PrivacidadePage />
    </MemoryRouter>,
  );

  expect(screen.getByRole("heading", { level: 1, name: "Política de privacidade" })).toBeInTheDocument();
  expect(document.title).toBe("Política de privacidade · Octapod");
  const texto = document.body.textContent;
  for (const trecho of ["data de nascimento, se você informar", "Vercel", "Render", "Supabase", "Brevo", "GitHub", "Excluir conta", "12 meses", "simulação de proventos", "o limite", "pagamentos das faturas", "lembrete 3 dias antes de pagar a fatura", "nome do cartão e quanto falta pagar", "Última atualização: 2 de janeiro de 2027", "a ordem das listas", "Google: só se você usar", "página de contato chega por e-mail", "“Excluir conta” não apaga as mensagens de contato", "não vê a sua senha do Google", "modo escuro e a moeda", "a moeda escolhida", "a quantidade de lançamentos de cada conta", "Ela não mostra valores nem lançamentos", "O dia em que você usou o site pela última vez", "desconectar, bloquear ou excluir uma conta", "a quantidade dos investimentos e das vendas", "a marca de dinheiro devolvido nas despesas"]) {
    expect(texto).toContain(trecho);
  }
  expect(screen.getByRole("link", { name: "fale com a gente" })).toHaveAttribute("href", "/contato");
  expect(screen.getByRole("link", { name: "octapod.app@gmail.com" })).toHaveAttribute("href", "mailto:octapod.app@gmail.com");
});
