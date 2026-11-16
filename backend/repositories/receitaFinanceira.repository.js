import Database from "../database/db.js";
import ReceitaFinanceira from "../entities/receitaFinanceira.entity.js";

export default class ReceitaFinanceiraRepository {
    constructor(banco = new Database()) {
        this.banco = banco;
    }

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

    async consultarAtendimentosRealizados(filtros = {}) {
        let sql = `
            SELECT 
                a.id AS ate_id,
                a.data AS ate_data,
                a.horarioInicio AS ate_horarioInicio,
                a.horarioFim AS ate_horarioFim,
                a.tipo AS ate_tipo,
                a.status AS ate_status,
                COALESCE(p.id, p2.id) AS pac_id,
                COALESCE(p.nome, p2.nome, 'Não informado') AS pac_nome,
                COALESCE(p.cpf, p2.cpf, '') AS pac_cpf,
                t.id AS tra_id,
                t.nome AS tra_nome,
                t.valorTotal AS tra_valorTotal,
                pro.id AS pro_id,
                pro.nome AS pro_nome,
                COALESCE(SUM(rf.valor), 0) AS total_recebido
            FROM atendimento a
            INNER JOIN agendamento ag ON a.id_agendamento = ag.id
            LEFT JOIN Tratamento t ON a.id_tratamento = t.id
            LEFT JOIN paciente p ON t.id_paciente = p.id
            LEFT JOIN paciente p2 ON ag.id_paciente = p2.id
            LEFT JOIN profissional pro ON ag.id_profissional = pro.id
            LEFT JOIN Receita_financeira rf ON a.id = rf.id_atendimento
            WHERE a.status = 'Concluido'
              AND (ag.status IS NULL OR ag.status != 'Cancelado')
              AND a.data <= CURRENT_DATE()
        `;
        const valores = [];

        if (filtros.pacienteId) {
            sql += ` AND (p.id = ? OR t.id_paciente = ? OR ag.id_paciente = ?)`;
            valores.push(filtros.pacienteId, filtros.pacienteId, filtros.pacienteId);
        }
        if (filtros.dataInicio) {
            sql += ` AND a.data >= ?`;
            valores.push(filtros.dataInicio);
        }
        if (filtros.dataFim) {
            sql += ` AND a.data <= ?`;
            valores.push(filtros.dataFim);
        }

        sql += `
            GROUP BY a.id, a.data, a.horarioInicio, a.horarioFim, a.tipo, a.status, 
                     p.id, p.nome, p.cpf, p2.id, p2.nome, p2.cpf, t.id, t.nome, t.valorTotal, pro.id, pro.nome
            ORDER BY a.data DESC, a.id DESC
        `;

        return await this.banco.ExecutaComando(sql, valores);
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
