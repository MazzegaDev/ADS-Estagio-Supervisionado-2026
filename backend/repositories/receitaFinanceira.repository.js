import Database from "../database/db.js";
import ReceitaFinanceira from "../entities/receitaFinanceira.entity.js";

export default class ReceitaFinanceiraRepository {
    constructor() { this.banco = new Database(); }

    async listar() {
        let rows = await this.banco.ExecutaComando("SELECT id, data, valor, pagamento, id_atendimento FROM Receita_financeira");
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