import { api } from "./ApiService";

/** As categorias são fixas e já vêm na ordem de mostrar: alfabética, com "Outros" no fim. */
export async function consultarCategoria() {
  const response = await api.get("/categorias");
  return response.data;
}
