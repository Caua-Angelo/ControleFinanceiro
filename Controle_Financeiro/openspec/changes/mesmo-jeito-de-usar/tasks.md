# Tasks

## 1. Defeitos

- [ ] 1.1 Olhinho em "Paguei a fatura", na exclusão de pagamento e em "Importar extrato". Verificação: `Components/ModalPagarFatura.test.tsx`, `Components/CardFatura.test.tsx` e `Components/ModalImportar.test.tsx`.
- [ ] 1.2 Falha ao carregar com "Tentar de novo" em todas as telas. Verificação: `Components/FalhaAoCarregar.test.tsx`, `Pages/Cartao.test.tsx` e os testes das outras telas que buscam dados.

## 2. Páginas

- [ ] 2.1 "Voltar" em Perfil, Usuários, Contato e Política de privacidade. Verificação: `Components/BotaoVoltar.test.tsx` e os testes dessas páginas.
- [ ] 2.2 Política de privacidade com o menu ou com o cabeçalho das páginas abertas. Verificação: `Pages/PrivacidadePage.test.tsx`.
- [ ] 2.3 Período de cada lugar no endereço. Verificação: `Pages/index.abas.test.tsx` e `Utils/periodoEvolucao.test.ts`.

## 3. Formulários

- [ ] 3.1 Erro no campo em login, cadastro, senhas, Perfil e Contato. Verificação: `Pages/LoginPage.test.tsx`, `Pages/RegisterPage.test.tsx`, `Pages/Perfil.test.tsx`, `Pages/ContatoPage.test.tsx` e as páginas de senha.
- [ ] 3.2 Erro ao enviar fixo perto do botão. Verificação: `Components/ErroAoEnviar.test.tsx` e os testes dos formulários.
- [ ] 3.3 "Cancelar" e o botão principal na mesma ordem, e "Cancelar" na "Nova transação". Verificação: `Components/botoesDasJanelas.test.tsx` e `Components/ModalNovaTransacao.test.tsx`.

## 4. Exclusão

- [ ] 4.1 "Desfazer" para cartão, compra parcelada, meta, repetição e pagamento. Verificação: `Utils/exclusaoComDesfazer.test.tsx` e os testes de cada lista.

## 5. Conferência

- [ ] 5.1 Rodar testes, lint, build e Lighthouse. Como complemento, passar o WAVE nas telas tocadas, nos modos claro e escuro, e conferir em 320px, 390px e 1440px.
