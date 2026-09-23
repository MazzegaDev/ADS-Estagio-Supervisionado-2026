# Refatoração da Atualização de Tratamentos

A atualização de um tratamento deve separar os dados principais do tratamento dos serviços vinculados a ele.

## 1. Buscar o tratamento

Criar uma função responsável por buscar somente os dados principais:

```txt
GET /tratamento/:tra_id
```

Retorno esperado:

```js
{
  tra_id: 25,
  tra_nome: "Pacote de fisioterapia",
  tra_quantidadeSessoes: 10,
  tra_valorTotal: 500,
  pac_id: 2
}
```

## 2. Buscar os serviços do tratamento

Criar outra função para buscar os serviços relacionados ao tratamento pelo `tra_id`:

```txt
GET /tratamento/:tra_id/servicos
```

Retorno esperado:

```js
[
  {
    traServ_id: 1,
    serv_id: 3,
    serv_nome: "Massagem",
    serv_valor: 100
  },
  {
    traServ_id: 2,
    serv_id: 5,
    serv_nome: "Avaliação",
    serv_valor: 50
  }
]
```

O `traServ_id` identifica o vínculo na tabela `tratamento_servico`, enquanto o `tra_id` identifica o tratamento.

## 3. Atualizar o tratamento

Primeiro, atualizar os dados principais usando o `tra_id`:

```sql
UPDATE Tratamento
SET nome = ?, quantidadeSessoes = ?, valorTotal = ?, id_paciente = ?
WHERE id = ?
```

## 4. Substituir a lista de serviços

Como a lista inteira será substituída, não é necessário atualizar vínculo por vínculo usando `traServ_id`.

Primeiro, remover os serviços antigos pelo `tra_id`:

```sql
DELETE FROM tratamento_servico
WHERE id_tratamento = ?
```

Depois, inserir novamente os serviços selecionados:

```sql
INSERT INTO tratamento_servico
(id_tratamento, id_servico, valorUnitario)
VALUES (?, ?, ?)
```

Cada serviço selecionado deve ser inserido individualmente.

## 5. Usar transação

Todas as operações devem ocorrer dentro da mesma transação:

```txt
BEGIN
  Atualizar tratamento
  Remover serviços antigos
  Inserir serviços novos
COMMIT
```

Se ocorrer algum erro:

```txt
ROLLBACK
```

Assim, o tratamento não fica atualizado sem os serviços ou com apenas parte da nova lista.

## Resumo

- `tra_id`: identifica o tratamento e será usado para remover os vínculos antigos.
- `traServ_id`: identifica um vínculo específico, mas não será necessário na substituição da lista inteira.
- A lista antiga é removida usando `WHERE id_tratamento = tra_id`.
- A nova lista é inserida serviço por serviço.
- Tudo deve ocorrer dentro de uma única transação.
- O frontend deixa de precisar enviar os `traServ_id` para essa atualização.


