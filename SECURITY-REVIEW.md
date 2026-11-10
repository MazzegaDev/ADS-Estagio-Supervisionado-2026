# Auditoria e Correções de Segurança — SAGE DER

## Resumo executivo

A auditoria estática inicial encontrou três vulnerabilidades confirmadas e dois pontos de atenção. As correções de código descritas abaixo foram implementadas; não foram realizados testes destrutivos, tentativas contra usuários reais nem testes na infraestrutura de produção.

| Classificação original | Quantidade | Estado da correção |
|---|---:|---|
| Alta | 2 | Corrigidas no código |
| Média | 1 | Hashing e migração implementados; executar migração no banco implantado |
| Crítica | 0 | — |
| Baixa | 0 | — |
| Pontos de atenção | 2 | SHA e flags de cookie corrigidos; infraestrutura permanece não verificada |

O endpoint público que criava administradores foi removido, e logs de requisições e falhas do banco agora omitem conteúdo de usuários e parâmetros SQL. Senhas novas são armazenadas com scrypt; há atualização automática no login e um comando de migração para contas legadas. A migração precisa ser executada contra o banco alvo, operação não realizada nesta sessão. A VM Oracle, o proxy, o TLS e os serviços externos não foram avaliados.

CVSS não foi calculado: o impacto depende de condições de deploy e não houve teste dinâmico que permita atribuir uma pontuação confiável.

## Vulnerabilidades confirmadas na auditoria inicial

### 1. Cadastro público cria usuário administrador

- **Categoria:** Controle de acesso quebrado
- **Severidade:** Alta
- **Confiança:** 10/10
- **Evidências originais:** [`backend/routes/auth.route.js`](./backend/routes/auth.route.js) expunha `/cadastro`; [`backend/controller/auth.controller.js`](./backend/controller/auth.controller.js) criava o perfil `ADM`.
- **Descrição e impacto:** A rota de cadastro não exige autenticação e o controller cria contas com perfil administrador. Uma conta criada por essa interface pode ser reconhecida como ADM pelo middleware e acessar operações administrativas e dados protegidos.
- **Correção:** Rota e controller de cadastro público removidos, assim como a página e o link de cadastro. A criação administrativa permanece no fluxo autenticado existente.
- **Verificação:** Teste automatizado confirma que `/auth/cadastro` não está registrado.

### 2. Logs de requisição podem conter dados pessoais de pacientes

- **Categoria:** Exposição de dados sensíveis
- **Severidade:** Alta
- **Confiança:** 9/10
- **Evidências originais:** [`backend/app.js`](./backend/app.js) instalava o logger globalmente; [`backend/middleware/logger.middleware.js`](./backend/middleware/logger.middleware.js) registrava corpos e respostas.
- **Descrição e impacto:** Campos de cadastro de pacientes não são todos removidos ou mascarados antes de serem escritos nos logs da aplicação. Os arquivos ou coletores desses logs podem, portanto, armazenar informação pessoal além do necessário.
- **Correção:** Logger global reduzido a método HTTP, status e duração. Os logs de erro do banco não incluem SQL, parâmetros nem mensagens potencialmente sensíveis; erros 404 e 500 não repetem URLs fornecidas pelo usuário. Respostas de erro não expõem mensagens internas.
- **Verificação:** Teste automatizado garante que o logger não registra URL, CPF nem conteúdo clínico.

### 3. Senhas persistidas sem hash

- **Categoria:** Falha criptográfica / armazenamento de credenciais
- **Severidade:** Média
- **Confiança:** 10/10
- **Evidências originais:** [`backend/repositories/usuario.repository.js`](./backend/repositories/usuario.repository.js) persistia e comparava texto simples.
- **Descrição e impacto:** Uma exposição da base de dados pode revelar senhas reutilizáveis de usuários. O fluxo de autenticação também depende de comparação direta com o valor persistido.
- **Correção:** Senhas novas e alteradas usam scrypt com salt aleatório e comparação em tempo constante; hashes são omitidos da serialização e da maioria das consultas. Senhas legadas são atualizadas no login bem-sucedido e pelo comando `cd backend; npm run migrate:passwords`.
- **Limitação operacional:** O comando de migração não foi executado porque este trabalho não operou no banco configurado. Execute-o em ambiente controlado e confirme o resultado antes de considerar as credenciais existentes migradas.

## Pontos de atenção — não confirmados como vulnerabilidades exploráveis

### Ações de deploy referenciadas por tags mutáveis

- **Categoria:** Cadeia de suprimentos
- **Severidade potencial:** Alta
- **Evidência original:** [`.github/workflows/main.yml`](./.github/workflows/main.yml) usava tags para as ações externas de deploy.
- **Risco:** Uma ação externa comprometida ou retaggeada poderia executar código no contexto do deploy. Não há evidência de comprometimento.
- **Correção:** As três ações externas estão fixadas por SHA: `actions/checkout`, `easingthemes/ssh-deploy` e `appleboy/ssh-action`. Permissões e secrets do GitHub continuam fora do escopo de verificação.

### Cookies sem `Secure` e `SameSite` explícitos no código

- **Categoria:** Sessão / CSRF / configuração
- **Evidência original:** [`backend/controller/auth.controller.js`](./backend/controller/auth.controller.js) definia somente `httpOnly`.
- **Risco remanescente:** A proteção efetiva ainda depende de HTTPS, proxy e comportamento do navegador no ambiente publicado.
- **Correção:** Cookie e limpeza de sessão usam `httpOnly` e `sameSite: "lax"`; `secure` é habilitado em produção. Testes automatizados verificam as opções.
- **Limitação:** TLS, proxy e comportamento da implantação não foram verificados.

## Resultado por categoria

| Categoria | Resultado da revisão estática |
|---|---|
| SQL Injection | Nenhum caminho óbvio confirmado na amostra revisada; valores SQL são geralmente parametrizados e ordenações dinâmicas inspecionadas usam opções permitidas. Não equivale a teste completo de todas as consultas. |
| XSS | Nenhum sink óbvio de HTML inseguro foi confirmado na amostra revisada. Não foram executados testes no navegador nem verificados todos os fluxos de entrada e renderização. |
| Controle de acesso | Cadastro público de ADM removido; teste estrutural verifica ausência da rota. As rotas de logs e diagnóstico continuam usando middleware que valida o perfil atual no banco. |
| Autenticação e sessão | Hash scrypt para senhas novas/alteradas, migração gradual no login e comando para migrar registros legados. Cookies `HttpOnly`/`SameSite` e `Secure` em produção. Não houve teste operacional de sessão em produção. |
| Configuração | Logger não registra payloads ou URLs e as falhas SQL omitem parâmetros. Nginx, TLS, portas, permissões e firewall não disponíveis no repositório. |
| CSRF | Cookie `SameSite=Lax`; não foram executados testes contra origem cruzada. Confirmar CORS e TLS no ambiente publicado. |
| Cadeia de suprimentos | Ações do workflow fixadas por SHA. A auditoria de dependências disponível foi offline e não estabelece o estado atual dos avisos. |
| Upload e negação de serviço | A revisão encontrou validação de imagem e limites no fluxo de upload observado. Não foram feitos testes de carga, DoS ou mutação de dados. |

## Autorização e matriz de acesso observada

O middleware [`backend/middleware/auth.middleware.js`](./backend/middleware/auth.middleware.js) valida o JWT e consulta o perfil atual no banco, em vez de depender somente da claim de perfil enviada no token. As rotas de logs e diagnóstico inspecionadas aplicam esse middleware. A rota pública de health check também passa pelo router de diagnóstico, que agora exige autenticação.

| Cenário | Evidência/teste |
|---|---|
| Sem autenticação | Testes de integração locais confirmaram resposta HTTP 401 nas rotas de logs e diagnóstico verificadas. |
| Perfil não ADM | Testes unitários do middleware confirmaram HTTP 403, inclusive com claim ADM adulterada no token, quando o perfil atual do banco não é ADM. |
| ADM | Teste unitário confirmou autorização quando o perfil atual consultado no banco é ADM. Não foi testada uma conta ADM real contra a base de produção. |
| Demais módulos | As rotas revisadas continuam usando os mecanismos existentes; não foi realizado teste exaustivo de autorização de cada operação e cada recurso/ID. |

Os testes acima são controles automatizados locais, não uma matriz dinâmica completa contra a aplicação publicada.

## Dependências, deploy e infraestrutura

- `backend/package-lock.json` e `frontend/my-app/package-lock.json` estão presentes.
- A consulta de advisories feita offline reportou zero avisos, mas não pode confirmar o estado atual dos advisories npm. Executar `npm audit` em ambiente conectado e revisar cada alerta antes de atualizar dependências.
- Não foi encontrada configuração Nginx versionada para revisão.
- Arquivos `.env` locais são ignorados e não foram lidos nem reproduzidos neste relatório.
- Regras de entrada/saída da VCN, Security Lists/NSGs, firewall Linux, exposição do MySQL, certificados, permissões da VM, secrets do GitHub e configuração SSH não puderam ser verificados neste repositório.

## Estado das correções e próximos passos

1. **Concluído no código:** remover cadastro público de ADM.
2. **Concluído no código:** reduzir logs a metadados e retirar payloads, URLs e parâmetros SQL dos registros de erro.
3. **Concluído no código; ação operacional pendente:** hashes scrypt e ferramenta de migração. Executar `npm run migrate:passwords` na pasta `backend` com configuração apontando ao banco alvo.
4. **Concluído no workflow:** fixar actions externas por SHA.
5. **Concluído no código; ambiente pendente:** flags explícitas de cookie. Confirmar HTTPS ponta a ponta e validar CSRF em homologação.
6. **Pendente:** verificar VM, Oracle Cloud, Nginx, portas, MySQL, workflows/secrets e advisories atuais.

## Metodologia e limitações

Análise estática inicial, seguida por alterações no código e testes automatizados locais. A migração de dados não foi executada. Não foram realizados testes destrutivos, força bruta, carga/DoS, exploração de terceiros ou testes contra produção. Portanto, a ausência de uma vulnerabilidade em uma categoria significa apenas que não foi confirmada nas superfícies revisadas; não constitui certificação de segurança.
