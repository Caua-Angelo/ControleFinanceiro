# Design

## Decisions

1. **Desconectar usa o que já existe.** A versão da sessão sobe, e todo login aberto deixa de valer na hora, como na troca de senha.
2. **Bloqueio é uma data.** `BloqueadoEm` vazio quer dizer liberada. Bloquear também desconecta, e a conferência de cada pedido olha o bloqueio, para um login feito no mesmo instante não escapar.
3. **O aviso do bloqueio só aparece a quem provou ser da conta.** Com a senha errada, a mensagem continua "E-mail ou senha incorretos.", para não revelar quem tem conta.
4. **Trocar a senha não desbloqueia.** O link de nova senha continua funcionando, mas a conta segue bloqueada.
5. **Último acesso guarda só o dia.** A API grava no primeiro pedido com login de cada dia, no horário de Brasília. Não guarda hora, lugar nem aparelho. Se a gravação falhar, o pedido da pessoa segue normalmente. Contas que não entraram depois desta mudança mostram "Sem registro".
6. **Excluir pede duas provas.** O e-mail digitado evita excluir a conta errada, e a senha protege se alguém pegar o computador do dono aberto. As duas são conferidas na API. O limite de tentativas é o mesmo das trocas de senha.
7. **A conta do dono é recusada na API**, e não só escondida na tela.
8. **Registro.** O log guarda a ação, o id da conta e o resultado, sem nome nem e-mail.

## Risks / Trade-offs

- [Excluir por engano] → só um backup traz a conta de volta. Por isso o bloqueio, que tem volta, aparece antes no menu.
- [Merge antes do script] → a API não acharia as colunas e pararia. O script só acrescenta colunas e pode rodar com a versão atual no ar.
