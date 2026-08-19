# Estrutura do Projeto

## Explicação da estrutura a ser utilizada

- **app** → Responsável pela configuração da aplicação, incluindo o Express, middlewares globais e registro das rotas.
- **server** → Responsável por inicializar o servidor e definir a porta em que a aplicação será executada.
- **routes** → Responsável por definir as rotas da API e direcionar cada requisição para o controller correspondente.
- **middlewares** → Responsável por executar verificações e processamentos antes que a requisição chegue ao controller, como autenticação, autorização e validações específicas.
- **controllers** → Responsável por receber e interpretar as requisições HTTP, realizar validações básicas dos dados recebidos e encaminhar a execução para a camada de Service. Também é responsável por retornar a resposta HTTP ao cliente.
- **services** → Responsável por concentrar as regras de negócio da aplicação e coordenar as operações necessárias entre diferentes componentes, como Controllers e Repositories.
- **repositories** → Responsável por realizar o acesso aos dados, encapsulando as operações de consulta, criação, alteração e exclusão no banco de dados.
- **entities** → Responsável por representar as entidades utilizadas pela aplicação e sua estrutura de dados, geralmente relacionadas às tabelas do banco de dados.
- **utils** → Contém funções utilitárias e genéricas que podem ser reutilizadas em diferentes partes do projeto, como validação de CPF/CNPJ, formatação de datas e outras funções auxiliares.

---

# Regra de Contribuição

Para manter o projeto organizado e evitar conflitos entre os integrantes, cada funcionalidade deverá ser desenvolvida em uma branch própria.

### 1. Escolha da funcionalidade

Defina a funcionalidade que será desenvolvida.

**Exemplo:** `Cadastro de clientes`

### 2. Criação da branch

Crie uma branch específica para a funcionalidade.

**Exemplo:**

    git checkout -b feature/cadastro-clientes

### 3. Desenvolvimento

Realize o desenvolvimento da funcionalidade dentro da branch criada.

Durante o desenvolvimento, faça commits pequenos e relacionados às alterações realizadas.

### 4. Testes

Após finalizar o desenvolvimento, realize os testes necessários para verificar se a funcionalidade está funcionando corretamente.

### 5. Merge

Com a funcionalidade concluída e testada, faça o merge da branch para a branch principal.

> **Importante:** antes de realizar o merge, certifique-se de que as alterações não quebraram funcionalidades existentes.

---

# Commits Semânticos

O uso de **commits semânticos não é obrigatório**, mas é recomendado para manter o histórico do projeto organizado e facilitar a identificação das alterações realizadas.

**Exemplo:**

    feat: adiciona cadastro de usuários

## Principais tipos

- **feat:** → Adição de uma nova funcionalidade.
- **fix:** → Correção de um bug ou comportamento incorreto.
- **refactor:** → Alteração na estrutura ou organização do código sem modificar seu comportamento.
- **docs:** → Alterações na documentação.
- **style:** → Alterações relacionadas à formatação do código, sem modificar sua lógica.
- **test:** → Criação ou alteração de testes.
- **chore:** → Tarefas de manutenção, configuração ou outras alterações que não envolvem diretamente uma funcionalidade.

### Exemplos

    feat: adiciona cadastro de clientes
    fix: corrige validação de CPF
    refactor: reorganiza controller de usuários
    docs: atualiza documentação da API
    style: ajusta formatação dos controllers
    test: adiciona testes para autenticação
    chore: configura eslint