// Nomes que os navegadores dão ao desenho feito pelo processador, no lugar da placa de vídeo.
const SEM_PLACA = /swiftshader|llvmpipe|software|basic render/i;

/** Falso quando o navegador não tem WebGL 2 ou desenha sem a placa de vídeo. Se ele esconde o nome da placa, vale como se tivesse. */
export function temPlacaDeVideo(): boolean {
  const gl = document.createElement("canvas").getContext("webgl2");
  if (!gl) return false;

  const info = gl.getExtension("WEBGL_debug_renderer_info");
  const nome = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
  gl.getExtension("WEBGL_lose_context")?.loseContext();
  return !SEM_PLACA.test(nome);
}
