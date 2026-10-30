import Database from "../database/db.js";
import PacienteEntity from "../entities/paciente.entity.js";

export default class PacienteRepository {
    constructor(banco = new Database()) { this.banco = banco; }

    async listar() {
        let rows = await this.banco.ExecutaComando("SELECT id, nome, cpf, dataNascimento, telefone, observacoes FROM paciente");
        return rows.map(row => PacienteEntity.toMap(row));
    }

    async gravar(entidade) {
        let sql = "INSERT INTO paciente (nome, cpf, dataNascimento, telefone, observacoes) VALUES (?, ?, ?, ?, ?)";
        entidade.pac_id = await this.banco.ExecutaComandoLastInserted(sql, [entidade.pac_nome, entidade.pac_cpf, entidade.pac_dataNascimento, entidade.pac_telefone, entidade.pac_observacoes]);
        return true;
    }

    async atualizar(entidade) {
        let sql = "UPDATE paciente SET nome = ?, cpf = ?, dataNascimento = ?, telefone = ?, observacoes = ? WHERE id = ?";
        return await this.banco.ExecutaComandoNonQuery(sql, [entidade.pac_nome, entidade.pac_cpf, entidade.pac_dataNascimento, entidade.pac_telefone, entidade.pac_observacoes, entidade.pac_id]);
    }

    async obter(id) {
        let rows = await this.banco.ExecutaComando("SELECT id, nome, cpf, dataNascimento, telefone, observacoes FROM paciente WHERE id = ?", [id]);
        return rows.length > 0 ? PacienteEntity.toMap(rows[0]) : null;
    }

    async excluir(id) {
        return await this.banco.ExecutaComandoNonQuery("DELETE FROM paciente WHERE id = ?", [id]);
    }
}
