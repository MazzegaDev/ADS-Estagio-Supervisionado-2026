# Estrutura do Projeto

## Explicação da estrutura a ser utilizada

- **app** → Responsável por configurar o Express, middlewares e rotas.
- **server** → Responsável por iniciar o servidor.
- **routes** → Responsável por intermediar a comunicação entre front-end e back-end.
- **Middleware** → Responsável pela autenticação e segurança  
- **controllers** → Responsável por interpretar as requisições HTTP, validar dados básicos da request e delegar a lógica para a camada de Service.
- **services** → Responsável por concentrar as regras de negócio da aplicação e orquestrar o acesso aos Repositories.
- **repositories** → Responsável por lidar diretamente com a persistência de dados, encapsulando todas as operações de banco de dados.
- **entities** → Representação de uma tabela do banco de dados.

---

# Regra de Contribuição

1. **Escolha a funcionalidade a ser desenvolvida.**
   Exemplo: cadastrar clientes.

2. **Crie uma branch** com o nome da funcionalidade a ser desenvolvida.

3. **Faça os commits** referentes ao desenvolvimento nessa branch.

4. **Ao finalizar o desenvolvimento e realizar os testes da funcionalidade, faça o merge** da branch com a branch principal.

---

# Commits semanticos - (Não Obrigatorio)
**Exemplo: "feat: funcionalidade cadastro de usuários"**
# Os principais tipos são:
- **feat:** → nova funcionalidade
- **fix:** → correção de bug
- **refactor:** → alteração no código sem mudar comportamento
- **docs:** → documentação
- **style:** → formatação/estilo
- **test:** → testes
- **chore:** → tarefas de manutenção/configuração