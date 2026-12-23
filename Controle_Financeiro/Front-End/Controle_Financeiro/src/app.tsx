import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Inicial from "./Pages/index.tsx";
import Categoria from "./Pages/Categoria.tsx";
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
import { VersaoPage } from "./Pages/VersaoPage.tsx";

function App() {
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
          <Route path="categoria" element={<Categoria />} />
          <Route path="transacao" element={<RedirecionaTransacao />} />
          <Route path="cartao" element={<Cartao />} />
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
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
        }}
      />
    </Router>
  );
}

export default App;
