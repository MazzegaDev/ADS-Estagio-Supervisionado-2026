import Database from "../database/db.js";
import AgendamentoEntity from "../entities/agendamento.entity.js";

export default class AgendamentoRepository {
    constructor() { this.banco = new Database(); }

async listar(status = "") {
        const filtros = [];
        const valores = [];

        const statusNormalizado = status.trim()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .toLocaleLowerCase("pt-BR");

        if (statusNormalizado === "pendente") {
            filtros.push("a.status = ? AND a.data < CURDATE()");
            valores.push("Agendado");
        } else if (statusNormalizado === "concluido" || statusNormalizado === "finalizado") {
            filtros.push("a.status IN (?, ?, ?)");
            valores.push("Concluído", "Concluido", "Finalizado");
        } else if (status) {
            filtros.push("a.status = ?");
            valores.push(status);
        }

        let sql = `
            SELECT a.id as age_id, a.data as age_data, a.status as age_status, 
                   a.tipo_agendamento as age_tipo_agendamento, /* <-- NOVO CAMPO AQUI */
                   a.observacao as age_observacao, a.id_profissional as age_id_profissional, 
                   a.id_paciente as age_id_paciente,
                   p.nome AS paciente_nome, prof.nome AS profissional_nome,
                   GROUP_CONCAT(DISTINCT s.nome ORDER BY s.nome SEPARATOR ', ') AS servicos_nomes
            FROM agendamento a
            LEFT JOIN paciente p ON a.id_paciente = p.id
            INNER JOIN profissional prof ON a.id_profissional = prof.id
            LEFT JOIN agendamento_servico ags ON a.id = ags.id_agendamento
            LEFT JOIN servico s ON ags.id_servico = s.id
            ${filtros.length ? `WHERE ${filtros.join(" AND ")}` : ""}
            GROUP BY a.id, a.data, a.status, a.tipo_agendamento, a.observacao, a.id_profissional, a.id_paciente, p.nome, prof.nome
            ORDER BY a.data ASC
        `;
        return await this.banco.ExecutaComando(sql, valores);
    }

    async gravar(entidade) {
        // <-- Adicionado tipo_agendamento no INSERT e mais um "?" nos VALUES
        let sql = "INSERT INTO agendamento (data, status, observacao, id_profissional, id_paciente, tipo_agendamento) VALUES (?, ?, ?, ?, ?, ?)";
        
        let idAgendamento = await this.banco.ExecutaComandoLastInserted(sql, [
            entidade.age_data, 
            entidade.age_status, 
            entidade.age_observacao, 
            entidade.age_id_profissional, 
            entidade.age_id_paciente,
            entidade.age_tipo_agendamento 
        ]);

        if (entidade.age_servicos && entidade.age_servicos.length > 0) {
            for (let id_servico of entidade.age_servicos) {
                await this.banco.ExecutaComandoNonQuery(
                    "INSERT INTO agendamento_servico (id_agendamento, id_servico) VALUES (?, ?)",
                    [idAgendamento, id_servico]
                );
            }
        }
        return true;
    }

    async obter(id) {
        let sql = "SELECT * FROM agendamento WHERE id = ?";
        let rows = await this.banco.ExecutaComando(sql, [id]);
        
        if (rows.length === 0) return null;

        let agendamento = AgendamentoEntity.toMap(rows[0]);

        let servicosRows = await this.banco.ExecutaComando("SELECT id_servico FROM agendamento_servico WHERE id_agendamento = ?", [id]);
        agendamento.age_servicos = servicosRows.map(s => s.id_servico);

        return agendamento;
    }

    async atualizar(entidade) {
        let sql = "UPDATE agendamento SET data = ?, status = ?, observacao = ?, id_profissional = ?, id_paciente = ? WHERE id = ?";
        await this.banco.ExecutaComandoNonQuery(sql, [
            entidade.age_data, entidade.age_status, entidade.age_observacao, 
            entidade.age_id_profissional, entidade.age_id_paciente, entidade.age_id
        ]);

        await this.banco.ExecutaComandoNonQuery("DELETE FROM agendamento_servico WHERE id_agendamento = ?", [entidade.age_id]);
        
        if (entidade.age_servicos && entidade.age_servicos.length > 0) {
            for (let id_servico of entidade.age_servicos) {
                await this.banco.ExecutaComandoNonQuery(
                    "INSERT INTO agendamento_servico (id_agendamento, id_servico) VALUES (?, ?)",
                    [entidade.age_id, id_servico]
                );
            }
        }
        return true;
    }

    async excluir(id) {
        return await this.banco.ExecutaComandoNonQuery("DELETE FROM agendamento WHERE id = ?", [id]);
    }
}