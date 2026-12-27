import { useEffect, useState, type JSX } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { ModalConfirmarEmail } from "../Components/ModalConfirmarEmail";
import { useEmailPendente } from "../Utils/emailPendente";
import { guardarTelaDepoisDoLogin } from "../Utils/telaDepoisDoLogin";

export function PrivateRoute({ children }: { children: JSX.Element }) {
  const token = localStorage.getItem("token");
  const emailPendente = useEmailPendente();
  const { pathname, search } = useLocation();

  // Link aberto sem login: volta para ele depois de entrar. Vale só o que a página achou ao abrir, porque o "Sair" também tira o token.
  // O endereço do início não conta: quem entra por ele cai na aba Transações.
  const [linkSemLogin] = useState(token || pathname + search === "/" ? null : pathname + search);
  useEffect(() => {
    if (linkSemLogin) guardarTelaDepoisDoLogin({ caminho: linkSemLogin, loginTerminou: false });
  }, [linkSemLogin]);

  if (!token) {
    return <Navigate to="/login" />;
  }

  // As páginas nem são montadas: a API recusaria todos os pedidos delas.
  return emailPendente ? <ModalConfirmarEmail /> : children;
}
