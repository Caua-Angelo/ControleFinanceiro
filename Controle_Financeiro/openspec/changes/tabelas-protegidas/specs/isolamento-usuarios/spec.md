## ADDED Requirements

### Requirement: Dados só pela API do Octapod
Toda tabela do Octapod no banco MUST ter a proteção por linha ligada. O acesso público do Supabase MUST NOT ler nem alterar nenhum dado, e a API do Octapod SHALL continuar lendo e gravando.

#### Scenario: Acesso público às tabelas
- **GIVEN** uma pessoa com o endereço do projeto no Supabase e a chave pública
- **WHEN** ela consulta ou apaga registros das tabelas do Octapod
- **THEN** nenhuma linha é mostrada nem apagada

#### Scenario: Uso normal do site
- **WHEN** a pessoa entra no Octapod e vê, cadastra, edita ou exclui um lançamento
- **THEN** tudo funciona como antes

#### Scenario: Tabela nova sem proteção
- **WHEN** uma mudança cria uma tabela sem a proteção
- **THEN** os testes falham antes da publicação
