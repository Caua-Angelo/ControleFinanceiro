import { Fragment, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { criarCategoria, consultarCategoria, deletarCategoria, alterarCategoria } from "../Services/CategoriaService";
import { Finalidade } from "../Types/Finalidade";
import type { CategoriaResponse } from "../Types/CategoriaResponse";
import { Button } from "../Components/Button";
import { CardSecao } from "../Components/CardSecao";
import { IconeEtiqueta, IconeMais } from "../Components/IconesSecao";
import { Pagina } from "../Components/Pagina";
import axios from "axios";
import { mensagemErroApi, mensagemErroCarregar } from "../Utils/mensagemErroApi";

export default function Categoria() {
  const [descricao, setDescricao] = useState("");
  const [finalidade, setFinalidade] = useState<Finalidade | "">("");
  const [categorias, setCategorias] = useState<CategoriaResponse[]>([]);
  const [paginaAtual, setPaginaAtual] = useState(1);
  const [descricaoEdit, setDescricaoEdit] = useState("");
  const [finalidadeEdit, setFinalidadeEdit] = useState<Finalidade | "">("");
  const [editandoId, setEditandoId] = useState<number | null>(null);
  const [showModal, setShowModal] = useState(false);
  const categoriasPorPagina = 4;
  const totalPaginas = Math.ceil(categorias.length / categoriasPorPagina);
  const indiceInicial = (paginaAtual - 1) * categoriasPorPagina;
  const indiceFinal = indiceInicial + categoriasPorPagina;
  const categoriasPaginadas = categorias.slice(indiceInicial, indiceFinal);

  const [loadingCriar, setLoadingCriar] = useState(false);
  const [loadingEditar, setLoadingEditar] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  async function CriarCategoria() {
    try {
      if (!descricao || finalidade === "") {
        toast.error("Preencha todos os campos");
        return;
      }
      setLoadingCriar(true);

      const payload = {
        descricao,
        finalidade: Number(finalidade),
      };

      const categoriaNova = await criarCategoria(payload);
      setCategorias((prev) => [...prev, categoriaNova]);
      toast.success("Categoria criada com sucesso!");
      setDescricao("");
      setFinalidade("");
    } catch (error) {
      console.error(error);
      toast.error(mensagemErroApi(error, "Erro ao criar categoria"));
    } finally {
      setLoadingCriar(false);
    }
  }

  async function DeletarCategoria(id: number) {
    if (!window.confirm("Tem certeza que deseja excluir?")) return;

    try {
      setDeletingId(id);

      await deletarCategoria(id);

      setCategorias((prev) => prev.filter((c) => c.id !== id));

      toast.success("Categoria excluída com sucesso!");
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        const mensagem = error.response?.data?.mensagem;

        if (mensagem) {
          toast.error(mensagem);
          return;
        }
      }

      toast.error("Erro ao excluir categoria");
    } finally {
      setDeletingId(null);
    }
  }

  useEffect(() => {
    const carregarCategorias = async () => {
      try {
        const data = await consultarCategoria();
        setCategorias(data);
      } catch (error: unknown) {
        if (axios.isAxiosError(error)) {
          if (error.response?.status !== 401) {
            toast.error(mensagemErroCarregar(error, "Erro ao carregar categorias"));
          }
        } else {
          console.error(error);
        }
      }
    };

    carregarCategorias();
  }, []);

  async function editarCategoria() {
    if (!editandoId || !descricaoEdit || finalidadeEdit === "") {
      toast.error("Preencha todos os campos");
      return;
    }

    try {
      setLoadingEditar(true);
      const payload = {
        descricao: descricaoEdit,
        finalidade: Number(finalidadeEdit),
      };

      const categoriaAtualizada = await alterarCategoria(editandoId, payload);

      setCategorias((prev) => prev.map((c) => (c.id === editandoId ? categoriaAtualizada : c)));

      setShowModal(false);
      setEditandoId(null);
      setDescricaoEdit("");
      setFinalidadeEdit("");

      toast.success("Categoria alterada com sucesso!");
    } catch (error) {
      console.error(error);
      toast.error(mensagemErroApi(error, "Erro ao alterar categoria"));
    } finally {
      setLoadingEditar(false);
    }
  }

  function abrirModalEditar(categoria: CategoriaResponse) {
    setEditandoId(categoria.id);
    setDescricaoEdit(categoria.descricao);
    setFinalidadeEdit(categoria.finalidade);
    setShowModal(true);
  }

  return (
    <Pagina>
        {/* Card de Criar Categoria */}
        <CardSecao titulo="Adicionar Nova Categoria" variante="formulario" icone={<IconeMais />}>

          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Descrição */}
              <div>
                <label htmlFor="input-descricao" className="mb-1 block text-sm font-medium text-abismo">
                  Descrição
                </label>
                <input
                  type="text"
                  id="input-descricao"
                  placeholder="Ex: Aluguel ou Salário"
                  value={descricao}
                  onChange={(e) => setDescricao(e.target.value)}
                  className="w-full rounded border border-borda bg-white p-2 focus:outline-none focus:border-tinta"
                />
              </div>

              {/* Finalidade */}
              <div>
                <label htmlFor="select-finalidade" className="mb-1 block text-sm font-medium text-abismo">
                  Finalidade
                </label>
                <select
                  id="select-finalidade"
                  value={finalidade}
                  onChange={(e) => setFinalidade(e.target.value === "" ? "" : Number(e.target.value))}
                  className="w-full border p-2 rounded border-borda bg-white focus:outline-none focus:border-tinta"
                >
                  <option value="">Selecione a Finalidade</option>
                  <option value={Finalidade.Despesa}>Despesa</option>
                  <option value={Finalidade.Receita}>Receita</option>
                  <option value={Finalidade.Investimento}>Investimento</option>
                </select>
              </div>

              {/* Espaço vazio */}
              <div></div>

              {/* Botão */}
              <div className="flex items-end">
                <Button onClick={CriarCategoria} label={loadingCriar ? "Salvando..." : "Criar Categoria"} disabled={loadingCriar} />
              </div>
            </div>
          </div>
        </CardSecao>

        {/* Card de Listar Categorias */}
        <CardSecao titulo="Lista de Categorias" icone={<IconeEtiqueta />}>

          {/* CABEÇALHO DESKTOP */}
          <div className="hidden md:grid grid-cols-[1fr_1fr_180px] gap-4 mb-2 px-4">
            <h3 className="text-xs font-bold uppercase tracking-[0.12em] text-texto-suave">Descrição</h3>

            <h3 className="text-xs font-bold uppercase tracking-[0.12em] text-texto-suave">Finalidade</h3>

            <h3 className="pr-2 text-right text-xs font-bold uppercase tracking-[0.12em] text-texto-suave">Ações</h3>
          </div>

          {categorias.length > 0 ? (
            <div className="space-y-2 md:h-80">
              {categoriasPaginadas.map((categoria, index) => (
                <Fragment key={categoria.id}>
                  {/* DESKTOP */}
                  <div
                    className={`
              hidden md:grid
              grid-cols-[1fr_1fr_180px]
              items-center
              px-4
              py-3
              rounded-lg
              border border-borda
              transition
              ${index % 2 === 0 ? "bg-white" : "bg-espuma"}
              hover:bg-tinta/5
            `}
                  >
                    {/* DESCRIÇÃO */}
                    <div className="font-medium text-abismo">{categoria.descricao}</div>

                    {/* FINALIDADE */}
                    <div className="text-texto-suave">{Finalidade[categoria.finalidade]}</div>

                    {/* AÇÕES */}
                    <div className="flex justify-end gap-2 pr-2">
                      <Button onClick={() => abrirModalEditar(categoria)} label="Editar" variant="acao" icone="editar" />

                      <Button
                        onClick={() => DeletarCategoria(categoria.id)}
                        label={deletingId === categoria.id ? "Excluindo..." : "Excluir"}
                        variant="acaoPerigo"
                        icone="excluir"
                        disabled={deletingId === categoria.id}
                      />
                    </div>
                  </div>

                  {/* MOBILE */}
                  <div
                    className={`
              md:hidden
              p-4
              rounded-lg
              border border-borda
              ${index % 2 === 0 ? "bg-white" : "bg-espuma"}
            `}
                  >
                    {/* DESCRIÇÃO */}
                    <div className="font-semibold text-lg text-abismo mb-3">{categoria.descricao}</div>

                    {/* FINALIDADE */}
                    <div className="flex justify-between gap-4 text-texto-suave">
                      <span className="font-medium">Finalidade</span>

                      <span>{Finalidade[categoria.finalidade]}</span>
                    </div>

                    {/* AÇÕES */}
                    <div className="flex gap-2 mt-4">
                      <Button onClick={() => abrirModalEditar(categoria)} label="Editar" variant="acao" icone="editar" />

                      <Button
                        onClick={() => DeletarCategoria(categoria.id)}
                        label={deletingId === categoria.id ? "Excluindo..." : "Excluir"}
                        variant="acaoPerigo"
                        icone="excluir"
                        disabled={deletingId === categoria.id}
                      />
                    </div>
                  </div>
                </Fragment>
              ))}
            </div>
          ) : (
            <p className="text-texto-suave text-center">Nenhuma categoria encontrada</p>
          )}

          {/* PAGINAÇÃO */}
          <div className="flex justify-center mt-4">
            <Button
              label=""
              variant="paginacao"
              onClick={() => {}}
              paginaAtual={paginaAtual}
              totalPaginas={totalPaginas}
              setPaginaAtual={setPaginaAtual}
            />
          </div>
        </CardSecao>

        {/* Modal de Edição */}
        {showModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white p-6 rounded-lg w-full max-w-md border border-borda">
              <h2 className="text-2xl font-semibold mb-4 text-abismo">Editar Categoria</h2>

              <div className="mb-4">
                <label htmlFor="input-descricao" className="block mb-1 text-abismo">
                  Descrição
                </label>
                <input
                  id="input-descricao"
                  type="text"
                  value={descricaoEdit}
                  onChange={(e) => setDescricaoEdit(e.target.value)}
                  className="w-full border border-borda p-2 rounded focus:outline-none focus:border-tinta"
                />
              </div>

              <div className="mb-4">
                <label htmlFor="select-finalidade" className="block mb-1 text-abismo">
                  Finalidade
                </label>
                <select
                  id="select-finalidade"
                  value={finalidadeEdit}
                  onChange={(e) => setFinalidadeEdit(e.target.value === "" ? "" : Number(e.target.value))}
                  className="w-full border border-borda p-2 rounded focus:outline-none focus:border-tinta"
                >
                  <option value="">Selecione</option>
                  <option value={Finalidade.Despesa}>Despesa</option>
                  <option value={Finalidade.Receita}>Receita</option>
                  <option value={Finalidade.Investimento}>Investimento</option>
                </select>
              </div>

              <div className="flex justify-center gap-2">
                <Button onClick={editarCategoria} label={loadingEditar ? "Salvando..." : "Salvar"} variant="saveModal" disabled={loadingEditar} />
                <Button onClick={() => setShowModal(false)} label="Cancelar" variant="cancelModal"></Button>
              </div>
            </div>
          </div>
        )}
    </Pagina>
  );
}
