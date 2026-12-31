import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
export default defineConfig({
  root: import.meta.dirname, base: "./", publicDir: false,
  define: { "import.meta.env.VITE_API_URL": '"https://previa.invalid/api"' },
  plugins: [
    { name: "previa", enforce: "pre",
      transform(c, id) {
        if (id.endsWith("/src/index.css")) return c.replace('@import "tailwindcss";', '@import "tailwindcss";\n@source "./";\n@source "../previa";');
        if (id.endsWith("/apiFicticia.ts")) return c.replace('Buffer.from(texto).toString("base64url")', 'btoa(texto).replace(/=+$/, "")');
        if (id.endsWith("/src/app.tsx")) return 'import { Painel } from "../previa/main.tsx";\n' + c.replace("BrowserRouter as Router", "MemoryRouter as Router").replace("<Router>", "<Router><Painel />");
        if (id.endsWith("/layout.tsx") || id.endsWith("/ApiService.ts")) return c.replace('window.location.href = "/login"', 'window.dispatchEvent(new Event("previa-sair"))');
        if (id.endsWith("/LoginPage.tsx")) return c.replace('setEmail] = useState("")', 'setEmail] = useState("ana@teste.com")').replace('setPassword] = useState("")', 'setPassword] = useState("senha-de-teste")').replaceAll("<input\n              id=", "<input readOnly\n              id=");
      } },
    react(), tailwindcss(),
  ],
  build: { outDir: "/tmp/previa-out", emptyOutDir: true, assetsInlineLimit: 1e8, cssCodeSplit: false, rolldownOptions: { output: { codeSplitting: false } } },
});
