# Documentação das Alterações: Agendamentos e Serviços

Este documento detalha todas as alterações arquiteturais, regras de negócio e melhorias de interface implementadas no sistema para atender às solicitações do professor da disciplina de Estágio Supervisionado.

---

## 📌 Sumário das Demandas

1. **Regra de Desativação/Exclusão de Serviços com Agendamentos Vinculados**:
   - Ao tentar excluir/desativar um serviço que possui agendamentos associados, o sistema não deve permitir a exclusão diretamente e deve alertar o usuário, exibindo detalhadamente quais agendamentos estão vinculados àquele serviço.
2. **Filtros e Visualização Inicial dos Agendamentos Mais Próximos (Padrão: 5 dias)**:
   - Na listagem inicial de agendamentos, implementar filtros completos (período, status, profissional e busca por paciente).
   - Ao carregar a tela, priorizar e exibir como filtro padrão os agendamentos dos **próximos 5 dias** a partir da data atual, ordenados pelos mais próximos.

---

## 1. Módulo de Serviços: Bloqueio e Aviso com Agendamentos Vinculados

### 1.1. Contexto e Problema Identificado
Anteriormente, ao clicar no botão de exclusão de um serviço, o sistema realizava a chamada de exclusão diretamente via API. Se o serviço já estivesse associado a registros na tabela associativa `agendamento_servico`, ocorria uma violação de chave estrangeira no MySQL, retornando erro genérico 500 sem feedback claro ao usuário.

### 1.2. Solução Implementada no Backend

1. **Repositório ([ServicoRepository](file:///d:/Backup%20%28%28n%C3%A3o%20excluir%29%29/Desktop/ESTAGIO/ADS-Estagio-Supervisionado-2026/backend/repositories/servico.repository.js))**:
   - Criado o método `consultarAgendamentos(idServico)`:
     ```sql
     SELECT a.id as age_id, a.data as age_data, a.status as age_status, 
            p.nome AS paciente_nome, prof.nome AS profissional_nome
     FROM agendamento_servico as_serv
     INNER JOIN agendamento a ON as_serv.id_agendamento = a.id
     INNER JOIN paciente p ON a.id_paciente = p.id
     INNER JOIN profissional prof ON a.id_profissional = prof.id
     WHERE as_serv.id_servico = ?
     ORDER BY a.data ASC
     ```

2. **Controller ([ServicoController](file:///d:/Backup%20%28%28n%C3%A3o%20excluir%29%29/Desktop/ESTAGIO/ADS-Estagio-Supervisionado-2026/backend/controller/servico.controller.js))**:
   - **`consultarAgendamentos(req, res)`**: Endpoint para verificar e retornar a lista de agendamentos que dependem daquele serviço.
   - **`deletar(req, res)`**: Modificado para realizar uma pré-checagem:
     - Se houver agendamentos vinculados, bloqueia a operação retornando status HTTP `400` com a mensagem `"Não é possível desativar/excluir este serviço porque existem agendamentos vinculados a ele."` e o array com os agendamentos.
     - Tratamento para capturar erros de integridade referencial (`ER_ROW_IS_REFERENCED_2` / código `1451`) caso o serviço esteja atrelado a tratamentos ou insumos.

3. **Rotas ([servico.route.js](file:///d:/Backup%20%28%28n%C3%A3o%20excluir%29%29/Desktop/ESTAGIO/ADS-Estagio-Supervisionado-2026/backend/routes/servico.route.js))**:
   - Registrada a rota:
     ```javascript
     router.get("/:id/agendamentos", auth.validarToken, (req, res) => {
         ctrl.consultarAgendamentos(req, res);
     });
     ```

4. **Tratamento no Agendamento ([AgendamentoController](file:///d:/Backup%20%28%28n%C3%A3o%20excluir%29%29/Desktop/ESTAGIO/ADS-Estagio-Supervisionado-2026/backend/controller/agendamento.controller.js))**:
   - Ao deletar agendamentos que já possuem atendimentos ou avaliações vinculadas, o controller agora devolve uma mensagem amigável instruindo a alterar o status para `"Cancelado"` em vez de falhar silenciosamente.

### 1.3. Solução Implementada no Frontend ([servicos/page.jsx](file:///d:/Backup%20%28%28n%C3%A3o%20excluir%29%29/Desktop/ESTAGIO/ADS-Estagio-Supervisionado-2026/frontend/my-app/src/app/adm/servicos/page.jsx))

Ao clicar no ícone de lixeira para excluir um serviço:
* É realizada uma chamada assíncrona ao endpoint `/servico/${id}/agendamentos` com indicador de carregamento (spinner).
* **Cenário A: O serviço possui agendamentos vinculados**:
  * É exibido o **Modal de Bloqueio** com destaque visual de alerta.
  * Título: *"Não é possível desativar ou excluir este serviço"*.
  * Explicação clara informando a quantidade de agendamentos vinculados.
  * Tabela integrada com os dados de cada agendamento afetado (**Data**, **Paciente**, **Profissional** e badge com o **Status**).
  * Botão direto *"Gerenciar Agendamentos"* que redireciona o usuário para a tela `/adm/agendamentos`.
* **Cenário B: O serviço NÃO possui agendamentos vinculados**:
  * É exibido um **Modal de Confirmação Seguro** perguntando se o usuário confirma a exclusão permanente do serviço.
  * Ao confirmar, chama `apiClient.delete` e recarrega a tabela com toast de sucesso.

---

## 2. Módulo de Agendamentos: Filtros Avançados e Listagem dos Próximos 5 Dias

### 2.1. Contexto e Problema Identificado
A tela inicial de agendamentos exibia todos os registros sem opções de filtro de período, status ou busca, e os agendamentos vinham ordenados apenas de forma decrescente no banco, sem destacar as consultas iminentes recomendadas pelo professor (ex: próximos 5 dias).

### 2.2. Solução Implementada no Backend

* **Repositório ([AgendamentoRepository](file:///d:/Backup%20%28%28n%C3%A3o%20excluir%29%29/Desktop/ESTAGIO/ADS-Estagio-Supervisionado-2026/backend/repositories/agendamento.repository.js))**:
  * A consulta SQL `listar()` foi enriquecida com `LEFT JOIN` nas tabelas `agendamento_servico` e `servico` e a função agregadora `GROUP_CONCAT`:
    ```sql
    SELECT a.id as age_id, a.data as age_data, a.status as age_status, 
           a.observacao as age_observacao, a.id_profissional as age_id_profissional, 
           a.id_paciente as age_id_paciente,
           p.nome AS paciente_nome, prof.nome AS profissional_nome,
           GROUP_CONCAT(DISTINCT s.nome ORDER BY s.nome SEPARATOR ', ') AS servicos_nomes
    FROM agendamento a
    INNER JOIN paciente p ON a.id_paciente = p.id
    INNER JOIN profissional prof ON a.id_profissional = prof.id
    LEFT JOIN agendamento_servico ags ON a.id = ags.id_agendamento
    LEFT JOIN servico s ON ags.id_servico = s.id
    GROUP BY a.id, a.data, a.status, a.observacao, a.id_profissional, a.id_paciente, p.nome, prof.nome
    ORDER BY a.data ASC
    ```
  * Permite que a tela exiba quais serviços compõem cada agendamento sem necessidade de requisições N+1.

### 2.3. Solução Implementada no Frontend ([agendamentos/page.jsx](file:///d:/Backup%20%28%28n%C3%A3o%20excluir%29%29/Desktop/ESTAGIO/ADS-Estagio-Supervisionado-2026/frontend/my-app/src/app/adm/agendamentos/page.jsx))

1. **Visualização Inicial Padrão (Próximos 5 Dias)**:
   * O estado `filtroPeriodo` inicia automaticamente com `"proximos5Dias"`.
   * A função calcula confiavelmente a data de hoje e o limite de 5 dias futuros via operações de data baseadas em string/calendário (`YYYY-MM-DD`), evitando problemas de fuso horário.
   * Ao carregar a tela, o usuário visualiza imediatamente apenas os agendamentos de **Hoje até Hoje + 5 dias**, ordenados pela data mais próxima.

2. **Barra de Filtros**:
   * **Busca por Paciente**: Input de texto em tempo real com ícone de pesquisa e botão para limpar busca.
   * **Select de Período**:
     * *Próximos 5 dias (Padrão)*
     * *Apenas hoje*
     * *Próximos 7 dias*
     * *Próximos 30 dias*
     * *Anteriores (Passados)*
     * *Personalizado (de/até)*: Abre inputs `date` para Data Inicial e Data Final.
     * *Todos os períodos*
   * **Select de Status**: *Todos*, *Agendado*, *Finalizado*, *Cancelado*.
   * **Select de Profissional**: Carregado dinamicamente a partir da API `/profissional`.
   * **Select de Ordenação**: *Mais próximos primeiro* (crescente) ou *Mais distantes primeiro* (decrescente).
   * **Botão "Limpar filtros"**: Reseta os filtros com um clique ao lado do contador de registros.

3. **Melhorias na Tabela e Badges de Proximidade**:
   * **Coluna Data**: Exibe a data formatada em pt-BR acompanhada de tags dinâmicas:
     * `"Hoje"` (badge âmbar em destaque)
     * `"Amanhã"` (badge azul)
     * `"Em X dias"` (badge rose suave)
     * `"Passado"` (badge cinza neutro)
   * **Coluna Serviço(s)**: Exibe badges com os nomes dos procedimentos associados.
   * **Coluna Status**: Badges coloridas consistentes com o design system do projeto.
   * **Modal de Confirmação de Exclusão**: Substituição do `window.confirm` por um modal estilizado com resumo do agendamento (Paciente, Data, Profissional e Status).
   * **Empty States Informativos**: Caso não haja agendamentos nos próximos 5 dias ou com os filtros ativos, exibe mensagem clara com botão para limpar filtros ou visualizar todos.

---

## 3. Tabela de Arquivos Modificados

| Arquivo | Camada | Descrição das Modificações |
| :--- | :--- | :--- |
| [servico.repository.js](file:///d:/Backup%20%28%28n%C3%A3o%20excluir%29%29/Desktop/ESTAGIO/ADS-Estagio-Supervisionado-2026/backend/repositories/servico.repository.js) | Backend (Repository) | Adicionado método `consultarAgendamentos` para buscar agendamentos vinculados ao serviço. |
| [servico.controller.js](file:///d:/Backup%20%28%28n%C3%A3o%20excluir%29%29/Desktop/ESTAGIO/ADS-Estagio-Supervisionado-2026/backend/controller/servico.controller.js) | Backend (Controller) | Criada ação `consultarAgendamentos` e validação no `deletar` para impedir exclusão com agendamentos ativos. |
| [servico.route.js](file:///d:/Backup%20%28%28n%C3%A3o%20excluir%29%29/Desktop/ESTAGIO/ADS-Estagio-Supervisionado-2026/backend/routes/servico.route.js) | Backend (Routes) | Registrada a rota `GET /:id/agendamentos`. |
| [agendamento.repository.js](file:///d:/Backup%20%28%28n%C3%A3o%20excluir%29%29/Desktop/ESTAGIO/ADS-Estagio-Supervisionado-2026/backend/repositories/agendamento.repository.js) | Backend (Repository) | Enriquecido `listar()` com `GROUP_CONCAT` dos serviços e ordenação por data crescente. |
| [agendamento.controller.js](file:///d:/Backup%20%28%28n%C3%A3o%20excluir%29%29/Desktop/ESTAGIO/ADS-Estagio-Supervisionado-2026/backend/controller/agendamento.controller.js) | Backend (Controller) | Tratamento gracioso de erro `1451` ao deletar agendamentos com atendimento/avaliação. |
| [servicos/page.jsx](file:///d:/Backup%20%28%28n%C3%A3o%20excluir%29%29/Desktop/ESTAGIO/ADS-Estagio-Supervisionado-2026/frontend/my-app/src/app/adm/servicos/page.jsx) | Frontend (Next.js) | Pré-verificação ao clicar em excluir, modal de aviso com listagem dos agendamentos e modal de confirmação. |
| [agendamentos/page.jsx](file:///d:/Backup%20%28%28n%C3%A3o%20excluir%29%29/Desktop/ESTAGIO/ADS-Estagio-Supervisionado-2026/frontend/my-app/src/app/adm/agendamentos/page.jsx) | Frontend (Next.js) | Filtros avançados, visualização padrão dos próximos 5 dias, badges de proximidade e modal de exclusão. |

---

## 4. Guia Rápido de Testes

### Teste 1: Regra de Bloqueio de Exclusão de Serviço
1. Acesse [http://localhost:3000/adm/servicos](http://localhost:3000/adm/servicos).
2. Localize um serviço que esteja vinculado a algum agendamento existente.
3. Clique no ícone de lixeira (**Excluir**).
4. **Resultado esperado**:
   - O modal de aviso *"Não é possível desativar ou excluir este serviço"* é exibido.
   - O modal mostra a lista dos agendamentos vinculados (Data, Paciente, Profissional e Status).
   - O botão *"Gerenciar Agendamentos"* permite navegar diretamente para a tela de agendamentos.
5. Em um serviço que **não** possui agendamentos, o modal de confirmação normal é exibido e a exclusão é efetuada normalmente.

### Teste 2: Filtros e Listagem dos Próximos 5 Dias
1. Acesse [http://localhost:3000/adm/agendamentos](http://localhost:3000/adm/agendamentos).
2. **Resultado esperado**:
   - A tela já carrega com o filtro de período em *"Próximos 5 dias (Padrão)"*.
   - Apenas os agendamentos entre a data de hoje e os próximos 5 dias são listados, ordenados pelos mais próximos.
   - Badges visuais como *"Hoje"*, *"Amanhã"* ou *"Em X dias"* aparecem ao lado da data.
   - As tags dos serviços vinculados aparecem na coluna *"Serviço(s)"*.
3. Altere o seletor de período para *"Apenas hoje"* ou *"Todos os períodos"* para alternar a exibição.
4. Teste a busca digitando o nome de um paciente no campo de pesquisa.
5. Teste o filtro por profissional, status e o intervalo de datas personalizado.
