import type { JSX } from "react";
import { Navigate } from "react-router-dom";
import { ModalConfirmarEmail } from "../Components/ModalConfirmarEmail";
import { useEmailPendente } from "../Utils/emailPendente";

export function PrivateRoute({ children }: { children: JSX.Element }) {
  const token = localStorage.getItem("token");
  const emailPendente = useEmailPendente();

  if (!token) {
    return <Navigate to="/login" />;
  }

  // As páginas nem são montadas: a API recusaria todos os pedidos delas.
  return emailPendente ? <ModalConfirmarEmail /> : children;
}
