# Fluxo de autenticação e criação de contas

Este documento descreve o cadastro público de pacientes, o login da equipe e a autorização das rotas administrativas no SAGE.

## Cadastro público de paciente

1. Na página de login (`frontend/my-app/src/app/page.jsx`), o link **Criar conta** abre `/cadastro`.
2. O formulário (`frontend/my-app/src/app/cadastro/page.jsx`) coleta nome, CPF, telefone, e-mail e senha. CPF e telefone recebem máscara e validação no navegador; o backend valida novamente os dados.
3. O formulário envia `POST /auth/cadastro`. Não envia perfil de acesso.
4. O controller valida os dados e cria, na mesma transação, o usuário e o registro correspondente em `paciente`. O repositório define o perfil fixo `PACIENTE`; tentativas de enviar `perfil`, `tipo`, `role` ou `usu_perfil` são ignoradas.
5. A senha desse cadastro é armazenada com bcrypt, usando `bcryptjs`. O fluxo não altera o schema do banco e não inicia uma sessão.

Contas `PACIENTE` não podem entrar no sistema interno: o login retorna `403` para esse perfil, e o middleware também bloqueia seu acesso às rotas internas. O SAGE ainda não possui um portal do paciente; a confirmação de cadastro informa essa limitação.

## Login da equipe e token

O login de usuários autorizados continua em `POST /auth/`:

1. O controller valida as credenciais por meio do repositório de usuários.
2. O repositório verifica o hash salvo. Cadastros públicos usam bcrypt; contas já existentes e os fluxos internos de criação/alteração continuam compatíveis com hashes `scrypt`. Senhas legadas em texto simples são verificadas e migradas para `scrypt` após um login bem-sucedido.
3. Se o perfil for `PACIENTE`, o login é negado antes de gerar token ou cookie.
4. Para os demais perfis, o backend assina um JWT com `SECRET`, com validade de cinco horas. O payload contém identificador, e-mail, perfil e, quando aplicável, dados do profissional.
5. O JWT é enviado no cookie `token`, com `httpOnly`, `sameSite: "lax"` e `secure` em produção. O frontend envia esse cookie automaticamente (`credentials: "include"`); o fluxo não depende de armazenar o token no `localStorage`.

`POST /auth/logout` limpa o cookie. `GET /auth/` retorna o usuário da sessão atual e exige token válido.

## Como o middleware autoriza as requisições

Em [auth.middleware.js](./backend/middleware/auth.middleware.js):

- `validarToken` exige o cookie e valida a assinatura e a expiração do JWT. Em seguida, consulta o usuário no banco pelo identificador do token e usa o perfil atual do banco, em vez de confiar no perfil contido no JWT.
- Sem cookie ou com token inválido/expirado, a resposta é `401`; usuário inexistente recebe `404`; perfil `PACIENTE` recebe `403`.
- `validarAdmin` aplica as mesmas verificações e permite a operação somente quando o perfil atual no banco é `ADM`; outros perfis recebem `403`.

Assim, alterar um perfil no cliente ou adulterar o perfil presente no payload do token não concede privilégios administrativos.

## Criação e administração de contas internas

As operações de gerenciamento de usuários em `backend/routes/usuario.route.js` exigem `validarAdmin`: consultar, criar, atualizar e excluir usuários. Isso inclui alterações de perfil e o endpoint que cria e vincula usuário a profissional.

Em `backend/routes/profissional.route.js`, criação, alteração e exclusão de profissionais também exigem `validarAdmin`. As consultas de profissionais exigem um token válido. Portanto, perfis `ADM` e `PROFISSIONAL` não são criados nem elevados pelo cadastro público; essa gestão fica nas rotas administrativas.

## Arquivos relacionados

- Login: `frontend/my-app/src/app/page.jsx`
- Formulário público: `frontend/my-app/src/app/cadastro/page.jsx`
- Rotas e controller de autenticação: `backend/routes/auth.route.js` e `backend/controller/auth.controller.js`
- Persistência de usuário e hash: `backend/repositories/usuario.repository.js` e `backend/utils/password.js`
- Validações do cadastro público: `backend/utils/cadastroPublico.validation.js`
- Autorização de usuários/profissionais: `backend/routes/usuario.route.js` e `backend/routes/profissional.route.js`

## Validação executada

Na implementação deste fluxo, a suíte do backend passou com **358 testes aprovados**, os testes focados de validação do frontend passaram com **4 testes**, o build do Next.js foi concluído e `git diff --check` não apontou problemas.
