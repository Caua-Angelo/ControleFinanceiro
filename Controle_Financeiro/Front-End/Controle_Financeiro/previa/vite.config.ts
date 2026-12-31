import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
// PREVIA=cores troca a lista de ajustes pelo seletor de cores do gráfico, com todos os ajustes ligados.
const cores = process.env.PREVIA === "cores";
export default defineConfig({
  root: import.meta.dirname, base: "./", publicDir: false,
  define: { __PREVIA_CORES__: JSON.stringify(cores), "import.meta.env.VITE_API_URL": '"https://previa.invalid/api"' },
  plugins: [
    { name: "previa", enforce: "pre",
      transform(c, id) {
        if (id.endsWith("/src/index.css")) return c.replace('@import "tailwindcss";', '@import "tailwindcss";\n@source "./";\n@source "../previa";');
        if (id.endsWith("/apiFicticia.ts")) return c.replace('Buffer.from(texto).toString("base64url")', 'btoa(texto).replace(/=+$/, "")');
        if (id.endsWith("/src/app.tsx")) return 'import ' + (cores ? '{ PainelCores as Painel } from "../previa/PainelCores.tsx"' : '{ Painel } from "../previa/main.tsx"') + ';\n' + c.replace("BrowserRouter as Router", "MemoryRouter as Router").replace("<Router>", "<Router><Painel />");
        if (id.endsWith("/layout.tsx") || id.endsWith("/ApiService.ts")) return c.replace('window.location.href = "/login"', 'window.dispatchEvent(new Event("previa-sair"))');
        if (id.endsWith("/LoginPage.tsx")) return c.replace('setEmail] = useState("")', 'setEmail] = useState("ana@teste.com")').replace('setPassword] = useState("")', 'setPassword] = useState("senha-de-teste")').replaceAll("<input\n              id=", "<input readOnly\n              id=");
      } },
    { name: "pagina", transformIndexHtml: (h) => cores
      ? h.replace(/<title>.*<\/title>/, "<title>Cores do gráfico Gastos por mês</title>").replace(/(claude:search" content=")[^"]*/, "$1Prévia clicável da tela Resumo do Octapod, um site de controle financeiro. Um painel no canto troca a cor do gráfico de linha Gastos por mês entre oito opções, com tons próprios para os modos claro e escuro. Os dados são inventados.")
      : h },
    react(), tailwindcss(),
  ],
  build: { outDir: "/tmp/previa-out", emptyOutDir: true, assetsInlineLimit: 1e8, cssCodeSplit: false, rolldownOptions: { output: { codeSplitting: false } } },
});
