import Database from "../database/db.js";
import ReceitaFinanceira from "../entities/receitaFinanceira.entity.js";

export default class ReceitaFinanceiraRepository {
    constructor() { this.banco = new Database(); }

    async listar() {
        let sql = `
            SELECT rf.id, rf.data, rf.valor, rf.pagamento, rf.id_atendimento,
                   COALESCE(p.nome, p2.nome, 'Não informado') AS paciente_nome,
                   COALESCE(t.nome, a.tipo, 'Atendimento Clínico') AS procedimento_nome
            FROM Receita_financeira rf
            LEFT JOIN atendimento a ON rf.id_atendimento = a.id
            LEFT JOIN agendamento ag ON a.id_agendamento = ag.id
            LEFT JOIN paciente p ON ag.id_paciente = p.id
            LEFT JOIN Tratamento t ON a.id_tratamento = t.id
            LEFT JOIN paciente p2 ON t.id_paciente = p2.id
            ORDER BY rf.data DESC, rf.id DESC
        `;
        let rows = await this.banco.ExecutaComando(sql);
        return rows.map(row => ReceitaFinanceira.toMap(row));
    }

    async listarPorAtendimento(idAtendimento) {
        let rows = await this.banco.ExecutaComando("SELECT id, data, valor, pagamento, id_atendimento FROM Receita_financeira WHERE id_atendimento = ?", [idAtendimento]);
        return rows.map(row => ReceitaFinanceira.toMap(row));
    }

    async gravar(entidade) {
        let sql = "INSERT INTO Receita_financeira (data, valor, pagamento, id_atendimento) VALUES (?, ?, ?, ?)";
        entidade.rece_id = await this.banco.ExecutaComandoLastInserted(sql, [entidade.rece_data, entidade.rece_valor, entidade.rece_pagamento, entidade.ate_id]);
        return true;
    }

    async obter(id) {
        let rows = await this.banco.ExecutaComando("SELECT id, data, valor, pagamento, id_atendimento FROM Receita_financeira WHERE id = ?", [id]);
        return rows.length > 0 ? ReceitaFinanceira.toMap(rows[0]) : null;
    }

    async atualizar(entidade) {
        let sql = "UPDATE Receita_financeira SET data = ?, valor = ?, pagamento = ?, id_atendimento = ? WHERE id = ?";
        return await this.banco.ExecutaComandoNonQuery(sql, [entidade.rece_data, entidade.rece_valor, entidade.rece_pagamento, entidade.ate_id, entidade.rece_id]);
    }

    async excluir(id) {
        return await this.banco.ExecutaComandoNonQuery("DELETE FROM Receita_financeira WHERE id = ?", [id]);
    }
}