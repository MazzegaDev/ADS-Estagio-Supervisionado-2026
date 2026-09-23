# Nova Forma de Listagem de Tratamentos

Para evitar que o mesmo tratamento apareça repetido devido ao relacionamento com vários serviços, as consultas devem ser separadas.

## 1. Listagem dos tratamentos

Criar uma função responsável apenas por listar os tratamentos e seus dados principais:

```txt
GET /tratamento
```

Essa consulta deve buscar:

- ID do tratamento;
- nome;
- quantidade de sessões;
- valor total;
- paciente relacionado.

Ela não deve fazer `JOIN` com `tratamento_servico` nem com `servico`, pois isso faria o tratamento aparecer uma vez para cada serviço vinculado.

Exemplo de retorno:

```js
[
  {
    tra_id: 25,
    tra_nome: "Pacote de fisioterapia",
    tra_quantidadeSessoes: 10,
    tra_valorTotal: 500,
    pac_id: 2,
    pac_nome: "João"
  },
  {
    tra_id: 26,
    tra_nome: "Pacote de massagem",
    tra_quantidadeSessoes: 5,
    tra_valorTotal: 250,
    pac_id: 3,
    pac_nome: "Maria"
  }
]
```

## 2. Listagem dos serviços de um tratamento

Criar outra função para buscar somente os serviços vinculados a um tratamento específico:

```txt
GET /tratamento/:tra_id/servicos
```

Essa consulta deve usar o ID do tratamento:

```sql
WHERE tratamento_servico.id_tratamento = ?
```

Exemplo de retorno:

```js
[
  {
    traServ_id: 1,
    tra_id: 25,
    serv_id: 3,
    serv_nome: "Massagem",
    serv_valor: 100,
    traServ_valorUnitario: 100
  },
  {
    traServ_id: 2,
    tra_id: 25,
    serv_id: 5,
    serv_nome: "Avaliação",
    serv_valor: 50,
    traServ_valorUnitario: 50
  }
]
```

Nesse retorno:

- `tra_id` identifica o tratamento;
- `serv_id` identifica o serviço;
- `traServ_id` identifica o vínculo na tabela `tratamento_servico`.

## 3. Uso no frontend

Na tela de listagem:

```js
const tratamentos = await apiClient.get("/tratamento");
```

Na tela de alteração ou detalhes:

```js
const tratamento = await apiClient.get(`/tratamento/${id}`);
const servicos = await apiClient.get(`/tratamento/${id}/servicos`);
```

Assim, cada endpoint retorna apenas aquilo que sua função precisa.

## Vantagens

- O tratamento não aparece repetido na listagem.
- A consulta de tratamentos fica mais simples.
- Os serviços são buscados somente quando necessário.
- O `traServ_id` continua disponível para cada vínculo.
- O frontend não precisa reconstruir um objeto a partir de um array repetido.
- A atualização dos serviços pode remover os vínculos antigos pelo `tra_id` e inserir a nova seleção.