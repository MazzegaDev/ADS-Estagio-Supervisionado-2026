import Database from "../database/db.js";
import AvaliacaoEntity from "../entities/avaliacao.entity.js";

export default class AvaliacaoRepository {
    constructor() { this.banco = new Database(); }

    async listar({ paciente = "", pacienteId = "", dataInicio = "", dataFim = "" } = {}) {
        const filtros = [];
        const valores = [];

        if (pacienteId) {
            filtros.push("(p.id = ? OR ag.id_paciente = ?)");
            valores.push(pacienteId, pacienteId);
        }

        if (paciente) {
            filtros.push("p.nome LIKE ?");
            valores.push(`%${paciente}%`);
        }

        if (dataInicio) {
            filtros.push("av.dataAvaliacao >= ?");
            valores.push(dataInicio);
        }

        if (dataFim) {
            filtros.push("av.dataAvaliacao <= ?");
            valores.push(dataFim);
        }

        let sql = `
            SELECT av.id as ava_id, av.dataAvaliacao as ava_dataAvaliacao, 
                   av.queixa as ava_queixa, av.resultado as ava_resultado, 
                   av.id_agendamento as ava_id_agendamento,
                   ag.data as agendamento_data, ag.age_hora as agendamento_hora, p.nome as paciente_nome,
                   p.id as paciente_id, ag.id_paciente as agendamento_id_paciente
            FROM avaliacao av
            LEFT JOIN agendamento ag ON av.id_agendamento = ag.id
            LEFT JOIN paciente p ON ag.id_paciente = p.id
            ${filtros.length ? `WHERE ${filtros.join(" AND ")}` : ""}
            ORDER BY av.dataAvaliacao DESC, ag.data DESC, ag.age_hora DESC
        `;
        return await this.banco.ExecutaComando(sql, valores);
    }

    async listarPorPaciente(id_paciente) {
        let sql = `
            SELECT av.id as ava_id, av.dataAvaliacao as ava_dataAvaliacao, 
                   av.queixa as ava_queixa, av.resultado as ava_resultado, 
                   av.id_agendamento as ava_id_agendamento,
                   ag.data as agendamento_data, ag.age_hora as agendamento_hora, p.nome as paciente_nome,
                   p.id as paciente_id, ag.id_paciente as agendamento_id_paciente
            FROM avaliacao av
            INNER JOIN agendamento ag ON av.id_agendamento = ag.id
            INNER JOIN paciente p ON ag.id_paciente = p.id
            WHERE p.id = ? OR ag.id_paciente = ?
            ORDER BY av.dataAvaliacao DESC, ag.data DESC, ag.age_hora DESC
        `;
        return await this.banco.ExecutaComando(sql, [id_paciente, id_paciente]);
    }

    async gravar(entidade) {
        let sql = "INSERT INTO avaliacao (dataAvaliacao, queixa, resultado, id_agendamento) VALUES (?, ?, ?, ?)";
        return await this.banco.ExecutaComandoLastInserted(sql, [
            entidade.ava_dataAvaliacao,
            entidade.ava_queixa,
            entidade.ava_resultado,
            entidade.ava_id_agendamento
        ]);
    }

    async obter(id) {
        let sql = "SELECT * FROM avaliacao WHERE id = ?";
        let rows = await this.banco.ExecutaComando(sql, [id]);
        if (rows.length === 0) return null;
        return AvaliacaoEntity.toMap(rows[0]);
    }

    async obterPorAgendamento(id_agendamento) {
        let sql = "SELECT * FROM avaliacao WHERE id_agendamento = ?";
        let rows = await this.banco.ExecutaComando(sql, [id_agendamento]);
        if (rows.length === 0) return null;
        return AvaliacaoEntity.toMap(rows[0]);
    }

    async consultarAtendimentosVinculados(id) {
        const sql = `
            SELECT a.id AS ate_id, a.data AS ate_data, a.status AS ate_status,
                   a.tipo AS ate_tipo, ag.id AS age_id, ag.data AS age_data,
                   ag.age_hora AS age_hora, p.nome AS paciente_nome
            FROM atendimento a
            LEFT JOIN agendamento ag ON a.id_agendamento = ag.id
            LEFT JOIN paciente p ON ag.id_paciente = p.id
            WHERE a.id_avaliacao = ?
            ORDER BY ag.data DESC, ag.age_hora DESC, a.id DESC
        `;

        return await this.banco.ExecutaComando(sql, [id]);
    }

    async atualizar(entidade) {
        let sql = "UPDATE avaliacao SET dataAvaliacao = ?, queixa = ?, resultado = ?, id_agendamento = ? WHERE id = ?";
        await this.banco.ExecutaComandoNonQuery(sql, [
            entidade.ava_dataAvaliacao,
            entidade.ava_queixa,
            entidade.ava_resultado,
            entidade.ava_id_agendamento,
            entidade.ava_id
        ]);
        return true;
    }

    async excluir(id) {
        return await this.banco.ExecutaComandoNonQuery("DELETE FROM avaliacao WHERE id = ?", [id]);
    }
}