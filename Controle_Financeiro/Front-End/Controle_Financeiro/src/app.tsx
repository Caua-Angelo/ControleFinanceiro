import { lazy, Suspense } from "react";
import { BrowserRouter as Router, Navigate, Routes, Route } from "react-router-dom";
import { RedirecionaTransacao } from "./routes/RedirecionaTransacao";
import { MolduraDoContato } from "./routes/MolduraDoContato";
import Layout from "./Components/layout.tsx";
import { LoginPage } from "./Pages/LoginPage.tsx";
import { PrivateRoute } from "./routes/PrivateRoute";
import { Toaster } from "react-hot-toast";
import { NaoEncontradaPage } from "./Pages/NaoEncontradaPage.tsx";
import { AbrirNoTopo } from "./Components/AbrirNoTopo";
import { useTelaPequena } from "./Utils/useTelaPequena";

// Cada tela é baixada quando é aberta; o Resumo, junto com a página (ferramentas/adiantarResumo.ts). O login, o cabeçalho e a página não encontrada são pequenos e vêm no primeiro arquivo.
const Inicial = lazy(() => import("./Pages/index.tsx"));
const RegisterPage = lazy(async () => ({ default: (await import("./Pages/RegisterPage.tsx")).RegisterPage }));
const Cartao = lazy(() => import("./Pages/Cartao.tsx"));
const EsqueciSenhaPage = lazy(async () => ({ default: (await import("./Pages/EsqueciSenhaPage.tsx")).EsqueciSenhaPage }));
const RedefinirSenhaPage = lazy(async () => ({ default: (await import("./Pages/RedefinirSenhaPage.tsx")).RedefinirSenhaPage }));
const ConfirmarEmailPage = lazy(async () => ({ default: (await import("./Pages/ConfirmarEmailPage.tsx")).ConfirmarEmailPage }));
const EntrarGooglePage = lazy(async () => ({ default: (await import("./Pages/EntrarGooglePage.tsx")).EntrarGooglePage }));
const DesligarLembretePage = lazy(async () => ({ default: (await import("./Pages/DesligarLembretePage.tsx")).DesligarLembretePage }));
const ImpostoDeRenda = lazy(async () => ({ default: (await import("./Pages/ImpostoDeRenda.tsx")).ImpostoDeRenda }));
const Perfil = lazy(async () => ({ default: (await import("./Pages/Perfil.tsx")).Perfil }));
const PrivacidadePage = lazy(async () => ({ default: (await import("./Pages/PrivacidadePage.tsx")).PrivacidadePage }));
const ConhecaPage = lazy(async () => ({ default: (await import("./Pages/ConhecaPage.tsx")).ConhecaPage }));
const ContatoPage = lazy(async () => ({ default: (await import("./Pages/ContatoPage.tsx")).ContatoPage }));
const UsuariosPage = lazy(async () => ({ default: (await import("./Pages/UsuariosPage.tsx")).UsuariosPage }));
const VersaoPage = lazy(async () => ({ default: (await import("./Pages/VersaoPage.tsx")).VersaoPage }));

// Espaço do topo até logo abaixo do cabeçalho no celular.
const ABAIXO_DO_CABECALHO = 72;

function App() {
  const telaPequena = useTelaPequena();

  return (
    <Router>
      <AbrirNoTopo />
      <Suspense fallback={null}>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/entrar-google" element={<EntrarGooglePage />} />
        <Route path="/esqueci-senha" element={<EsqueciSenhaPage />} />
        <Route path="/redefinir-senha" element={<RedefinirSenhaPage />} />
        <Route path="/conheca" element={<ConhecaPage />} />
        <Route path="/contato" element={<MolduraDoContato />}>
          <Route index element={<ContatoPage />} />
        </Route>
        <Route path="/privacidade" element={<PrivacidadePage />} />
        <Route path="/confirmar-email" element={<ConfirmarEmailPage />} />
        <Route path="/desligar-lembrete" element={<DesligarLembretePage />} />

        <Route
          path="/"
          element={
            <PrivateRoute>
              <Layout />
            </PrivateRoute>
          }
        >
          <Route index element={<Inicial />} />
          {/* As categorias são fixas; o endereço da tela antiga leva ao Resumo. */}
          <Route path="categoria" element={<Navigate to="/" replace />} />
          <Route path="transacao" element={<RedirecionaTransacao />} />
          <Route path="cartao" element={<Cartao />} />
          <Route path="imposto-de-renda" element={<ImpostoDeRenda />} />
          <Route path="perfil" element={<Perfil />} />
          {/* Só a conta do dono vê os usuários; a API responde 404 para as outras. */}
          <Route path="usuarios" element={<UsuariosPage />} />
        </Route>

        {/* Só a conta do dono vê a versão; a API responde 404 para as outras. */}
        <Route
          path="/versao"
          element={
            <PrivateRoute>
              <VersaoPage />
            </PrivateRoute>
          }
        />
        <Route path="*" element={<NaoEncontradaPage />} />
      </Routes>
      </Suspense>
      {/* Os avisos não cobrem o menu nem, no celular, o "Salvar" dos modais, e os cliques passam através deles. */}
      <Toaster
        position={telaPequena ? "top-center" : "bottom-right"}
        containerStyle={telaPequena ? { top: ABAIXO_DO_CABECALHO } : undefined}
        toastOptions={{
          duration: 3000,
          style: { pointerEvents: "none", background: "var(--color-superficie)", color: "var(--color-texto)" },
        }}
      />
    </Router>
  );
}

export default App;
