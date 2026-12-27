# Design

## Decisions

1. **Senha errada responde 400, não 401**, como na troca de e-mail: o site encerra a sessão quando recebe 401. As duas rotas têm o limite de tentativas por IP da troca de senha.
2. **A troca de senha encerra todas as sessões**, com a versão de sessão que já existe, e cancela os links de recuperação em aberto. Alternativa descartada: manter o aparelho atual conectado, que exigiria devolver outro login só para este caso.
3. **Excluir na ordem certa, em uma transação do banco:** parcelas e compras, transações, recorrências, cartões e por fim a conta. As regras do banco que impedem apagar um cartão em uso continuam valendo no resto do site. Alternativa descartada: mudar essas regras, que pediria um script no Supabase.
4. **A tabela `CategoriaAntiga` guarda o número da conta** e não tem ligação com ela. As linhas da conta são apagadas junto.
5. **As cópias de segurança não são alteradas.** Elas vencem sozinhas, e a política diz o prazo.

## Risks

- [Restaurar uma cópia antiga traz de volta uma conta excluída] → a política informa que as cópias existem por até 12 meses; numa restauração, as exclusões posteriores precisam ser refeitas.
- [Exclusão por engano] → a janela pede a senha e avisa que não dá para desfazer.
- [A política ficar desatualizada] → serviço externo novo precisa entrar nela; a regra vai no AGENTS.md.
