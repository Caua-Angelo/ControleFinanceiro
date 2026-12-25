import desenho from "../assets/tentaculos.svg";

/** Tentáculos do polvo que sobem do pé da tela, atrás do conteúdo. Só enfeite. */
export function Tentaculos({ lado }: { lado: "esquerda" | "direita" }) {
  return (
    <img
      src={desenho}
      alt=""
      data-testid="tentaculos"
      className={`pointer-events-none absolute bottom-0 -z-10 max-h-[45vh] w-full object-contain object-bottom lg:w-[52vw] lg:max-w-[760px] ${
        lado === "esquerda" ? "left-0 lg:object-left-bottom" : "right-0 lg:object-right-bottom"
      }`}
    />
  );
}
