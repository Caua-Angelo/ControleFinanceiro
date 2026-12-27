import { useState, type ComponentProps } from "react";

type CampoSenhaProps = Omit<ComponentProps<"input">, "type"> & {
  /** O navegador e o gerenciador de senhas usam isto para preencher ou sugerir a senha. */
  autoComplete: "current-password" | "new-password";
};

/** Campo de senha com o botão que mostra e esconde o que foi digitado. */
export function CampoSenha({ className = "", disabled, ...campo }: CampoSenhaProps) {
  const [visivel, setVisivel] = useState(false);

  return (
    <div className="relative">
      <input {...campo} disabled={disabled} type={visivel ? "text" : "password"} autoCapitalize="none" autoCorrect="off" spellCheck={false} className={`${className} pr-12!`} />
      <button
        type="button"
        aria-label={visivel ? "Esconder senha" : "Mostrar senha"}
        disabled={disabled}
        onClick={() => setVisivel(!visivel)}
        className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-lg text-texto-suave transition hover:text-texto focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-tinta"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="h-5 w-5">
          <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
          <circle cx="12" cy="12" r="3" />
          {visivel && <path d="M3 3l18 18" />}
        </svg>
      </button>
    </div>
  );
}
