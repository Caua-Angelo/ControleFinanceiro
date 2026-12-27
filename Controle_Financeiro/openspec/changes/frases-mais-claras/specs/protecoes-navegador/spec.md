## MODIFIED Requirements

### Requirement: Mensagens de erro sem detalhe técnico
A API SHALL mostrar ao usuário apenas mensagens escritas pelo próprio sistema. Para qualquer outro erro, ela SHALL responder "Algo deu errado do nosso lado. Tente de novo em alguns minutos." e guardar o detalhe no log.

#### Scenario: Regra do sistema
- **WHEN** um pedido desrespeita uma regra, como excluir um cartão com lançamentos recorrentes
- **THEN** a resposta traz a mensagem da regra

#### Scenario: Erro inesperado
- **WHEN** acontece um erro técnico
- **THEN** a resposta é 500 com "Algo deu errado do nosso lado. Tente de novo em alguns minutos.", e o detalhe aparece só no log

#### Scenario: JSON inválido
- **WHEN** o corpo do pedido não pode ser lido
- **THEN** a resposta é 400 sem nomes de classes internas
