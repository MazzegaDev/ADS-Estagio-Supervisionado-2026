import Database from "../database/db.js";
import AvaliacaoEntity from "../entities/avaliacao.entity.js";

export default class AvaliacaoRepository {
    constructor() { this.banco = new Database(); }

    async listar() {
        let sql = `
            SELECT av.id as ava_id, av.dataAvaliacao as ava_dataAvaliacao, 
                   av.queixa as ava_queixa, av.resultado as ava_resultado, 
                   av.id_agendamento as ava_id_agendamento,
                   ag.data as agendamento_data, p.nome as paciente_nome
            FROM avaliacao av
            LEFT JOIN agendamento ag ON av.id_agendamento = ag.id
            LEFT JOIN paciente p ON ag.id_paciente = p.id
            ORDER BY av.dataAvaliacao DESC
        `;
        return await this.banco.ExecutaComando(sql);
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