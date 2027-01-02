const EMAIL_VALIDO = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

/** O que falta no e-mail digitado, para mostrar no campo. */
export function problemaNoEmail(email: string): string | false {
  if (!email.trim()) return "Escreva o e-mail.";
  return !EMAIL_VALIDO.test(email.trim()) && "Escreva um e-mail válido, como nome@exemplo.com.";
}
