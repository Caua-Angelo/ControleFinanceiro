import type { CategoriaResponse } from "../Types/CategoriaResponse";
import { api } from "./ApiService";
import { reaproveitar } from "./respostasRecentes";

/** As categorias são fixas e já vêm na ordem de mostrar: alfabética, com "Outros" no fim. */
export function consultarCategoria() {
  return reaproveitar("/categorias", async () => (await api.get<CategoriaResponse[]>("/categorias")).data);
}
