import { BrowserRouter as Router, Navigate, Routes, Route } from "react-router-dom";
import Inicial from "./Pages/index.tsx";
import { RedirecionaTransacao } from "./routes/RedirecionaTransacao";
import Layout from "./Components/layout.tsx";
import { LoginPage } from "./Pages/LoginPage.tsx";
import { PrivateRoute } from "./routes/PrivateRoute";
import { Toaster } from "react-hot-toast";
import { RegisterPage } from "./Pages/RegisterPage.tsx";
import Cartao from "./Pages/Cartao.tsx";
import { EsqueciSenhaPage } from "./Pages/EsqueciSenhaPage.tsx";
import { RedefinirSenhaPage } from "./Pages/RedefinirSenhaPage.tsx";
import { ConfirmarEmailPage } from "./Pages/ConfirmarEmailPage.tsx";
import { NaoEncontradaPage } from "./Pages/NaoEncontradaPage.tsx";
import { ImpostoDeRenda } from "./Pages/ImpostoDeRenda.tsx";
import { Perfil } from "./Pages/Perfil.tsx";
import { VersaoPage } from "./Pages/VersaoPage.tsx";
import { useTelaPequena } from "./Utils/useTelaPequena";

// Espaço do topo até logo abaixo do cabeçalho no celular.
const ABAIXO_DO_CABECALHO = 72;

function App() {
  const telaPequena = useTelaPequena();

  return (
    <Router>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/esqueci-senha" element={<EsqueciSenhaPage />} />
        <Route path="/redefinir-senha" element={<RedefinirSenhaPage />} />
        <Route path="/confirmar-email" element={<ConfirmarEmailPage />} />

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
      {/* Os avisos não cobrem o menu nem, no celular, o "Salvar" dos modais, e os cliques passam através deles. */}
      <Toaster
        position={telaPequena ? "top-center" : "bottom-right"}
        containerStyle={telaPequena ? { top: ABAIXO_DO_CABECALHO } : undefined}
        toastOptions={{
          duration: 3000,
          style: { pointerEvents: "none" },
        }}
      />
    </Router>
  );
}

export default App;
