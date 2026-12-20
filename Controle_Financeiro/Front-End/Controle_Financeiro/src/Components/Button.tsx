import trashCan from "../assets/trash.png";
import pencil from "../assets/pencil.png";
interface ButtonProps {
  label: string;
  onClick: () => void;
  className?: string;
  variant?: "primary" | "edit" | "delete" | "saveModal" | "cancelModal" | "paginacao";
  // Props específicas para paginação
  totalPaginas?: number;
  paginaAtual?: number;
  setPaginaAtual?: (pagina: number) => void;
  disabled?: boolean;
}

export function Button({ label, onClick, className = "", variant = "primary", totalPaginas, paginaAtual, setPaginaAtual, disabled }: ButtonProps) {
  const variantClass =
    {
      primary: "bg-tinta hover:bg-tinta-escura w-full h-11",
      edit: "bg-tinta hover:bg-tinta-escura px-3 py-2",
      delete: "bg-despesa hover:brightness-90 px-3 py-2",
      saveModal: "px-4 py-2 bg-tinta text-white rounded hover:bg-tinta-escura",
      cancelModal: "px-4 py-2 bg-borda text-abismo rounded hover:bg-espuma",
      paginacao: "w-fit mx-auto",
    }[variant] ?? "";

  const variantIcon =
    {
      primary: null,
      edit: pencil,
      delete: trashCan,
      cancelModal: null,
      saveModal: null,
      paginacao: null,
    }[variant] ?? null;

  // Renderização especial para paginação
  if (variant === "paginacao" && totalPaginas && setPaginaAtual) {
    return (
      <div className={`flex justify-center  gap-2 mt-6 w-fit mx-auto  ${className}`}>
        {Array.from({ length: totalPaginas }).map((_, index) => {
          const pagina = index + 1;
          return (
            <button
              key={pagina}
              onClick={() => setPaginaAtual(pagina)}
              className={`px-3 py-1 rounded ${paginaAtual === pagina ? "bg-tinta text-white" : "bg-espuma hover:bg-borda text-abismo"}`}
            >
              {pagina}
            </button>
          );
        })}
      </div>
    );
  }
  //retorno normal para os outros tipos de botão
  return (
    <button
      onClick={disabled ? undefined : onClick}
      disabled={disabled}
      className={`flex items-center justify-center gap-1 text-white rounded transition ${variantClass} ${className} ${
        disabled ? "opacity-50 cursor-not-allowed" : ""
      }`}
    >
      {variantIcon && <img src={variantIcon} alt={label} className="w-5 h-5" />}
      {label}
    </button>
  );
}
