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
            SELECT a.id as age_id, a.data as age_data, a.age_hora as age_hora, a.status as age_status,
                   a.tipo_agendamento as age_tipo_agendamento,
                   a.id_tratamento as age_id_tratamento,
                   t.nome as tratamento_nome,
                   t.valorTotal as tratamento_valor_total,
                   t.quantidadeSessoes as tratamento_quantidade_sessoes,
                   a.observacao as age_observacao, a.id_profissional as age_id_profissional, 
                   a.id_paciente as age_id_paciente,
                   p.nome AS paciente_nome, prof.nome AS profissional_nome,
                   GROUP_CONCAT(DISTINCT s.nome ORDER BY s.nome SEPARATOR ', ') AS servicos_nomes
            FROM agendamento a
            LEFT JOIN paciente p ON a.id_paciente = p.id
            INNER JOIN profissional prof ON a.id_profissional = prof.id
            LEFT JOIN Tratamento t ON a.id_tratamento = t.id
            LEFT JOIN agendamento_servico ags ON a.id = ags.id_agendamento
            LEFT JOIN servico s ON ags.id_servico = s.id
            ${filtros.length ? `WHERE ${filtros.join(" AND ")}` : ""}
            GROUP BY a.id, a.data, a.age_hora, a.status, a.tipo_agendamento, a.id_tratamento, t.nome, t.valorTotal, t.quantidadeSessoes, a.observacao, a.id_profissional, a.id_paciente, p.nome, prof.nome
            ORDER BY a.data ASC, a.age_hora ASC
        `;
        return await this.banco.ExecutaComando(sql, valores);
    }

    async verificarDisponibilidade(id_profissional, data, hora, id_agendamento = null, tipo_agendamento = null) {
        let dataStr = data;
        if (dataStr instanceof Date) {
            dataStr = [
                dataStr.getFullYear(),
                String(dataStr.getMonth() + 1).padStart(2, "0"),
                String(dataStr.getDate()).padStart(2, "0"),
            ].join("-");
        } else if (typeof dataStr === "string") {
            dataStr = dataStr.slice(0, 10);
        }

        const bloqueioDiaInteiro = tipo_agendamento === "Bloqueio Administrativo"
            && (hora === "00:00" || hora === "00:00:00");
        const valores = [id_profissional, dataStr];
        let filtroId = "";

        if (id_agendamento !== null && id_agendamento !== undefined) {
            filtroId = "AND id <> ?";
        }

        const filtroHorario = bloqueioDiaInteiro
            ? "AND status IN ('Agendado', 'Pendente')"
            : `AND status NOT IN ('Cancelado', 'Faltou')
               AND (
                   age_hora = ?
                   OR (tipo_agendamento = 'Bloqueio Administrativo' AND (age_hora = '00:00:00' OR age_hora = '00:00'))
               )`;
        if (!bloqueioDiaInteiro) valores.push(hora);
        if (id_agendamento !== null && id_agendamento !== undefined) valores.push(id_agendamento);

        const rows = await this.banco.ExecutaComando(
            `SELECT COUNT(*) AS total
             FROM agendamento
             WHERE id_profissional = ?
               AND data = ?
               ${filtroHorario}
               ${filtroId}`,
            valores
        );

        return Number(rows[0]?.total || 0) > 0;
    }

    async buscarAgendamentosAtivosPorDia(id_profissional, data) {
        return await this.banco.ExecutaComando(
            `SELECT
                a.id AS age_id,
                a.data AS age_data,
                a.age_hora,
                a.status AS age_status,
                a.id_profissional AS age_id_profissional,
                a.id_paciente AS age_id_paciente,
                p.nome AS paciente_nome
             FROM agendamento a
             LEFT JOIN paciente p ON p.id = a.id_paciente
             WHERE a.id_profissional = ?
               AND a.data = ?
               AND a.status IN ('Agendado', 'Pendente')
               AND a.tipo_agendamento <> 'Bloqueio Administrativo'
             ORDER BY a.age_hora ASC, a.id ASC`,
            [id_profissional, data]
        );
    }

    async gravar(entidade) {
        const executarTransacao = typeof this.banco?.ExecutaTransacao === "function"
            ? (op) => this.banco.ExecutaTransacao(op)
            : (op) => op();

        return await executarTransacao(async () => {
            let sql = "INSERT INTO agendamento (data, age_hora, status, observacao, id_profissional, id_paciente, tipo_agendamento, id_tratamento) VALUES (?, ?, ?, ?, ?, ?, ?, ?)";
            const horaNormalizada = typeof entidade.age_hora === "string" && entidade.age_hora.length === 5
                ? `${entidade.age_hora}:00`
                : (entidade.age_hora || "08:00:00");

            let idAgendamento = await this.banco.ExecutaComandoLastInserted(sql, [
                entidade.age_data,
                horaNormalizada,
                entidade.age_status,
                entidade.age_observacao,
                entidade.age_id_profissional,
                entidade.age_id_paciente,
                entidade.age_tipo_agendamento,
                entidade.age_id_tratamento || null
            ]);

            let servicosParaInserir = entidade.age_servicos || [];
            if ((!servicosParaInserir || servicosParaInserir.length === 0) && entidade.age_id_tratamento) {
                const servicosTratamento = await this.banco.ExecutaComando(
                    "SELECT id_servico FROM tratamento_servico WHERE id_tratamento = ?",
                    [entidade.age_id_tratamento]
                );
                servicosParaInserir = servicosTratamento.map(st => st.id_servico);
            }

            if (servicosParaInserir && servicosParaInserir.length > 0) {
                for (let id_servico of servicosParaInserir) {
                    await this.banco.ExecutaComandoNonQuery(
                        "INSERT INTO agendamento_servico (id_agendamento, id_servico) VALUES (?, ?)",
                        [idAgendamento, id_servico]
                    );
                }
            }
            return true;
        });
    }

    async obter(id) {
        let sql = `
            SELECT a.*, 
                   t.nome as tratamento_nome, 
                   t.valorTotal as tratamento_valor_total, 
                   t.quantidadeSessoes as tratamento_quantidade_sessoes
            FROM agendamento a
            LEFT JOIN Tratamento t ON a.id_tratamento = t.id
            WHERE a.id = ?
        `;
        let rows = await this.banco.ExecutaComando(sql, [id]);
        
        if (rows.length === 0) return null;

        let agendamento = AgendamentoEntity.toMap(rows[0]);

        let servicosRows = await this.banco.ExecutaComando("SELECT id_servico FROM agendamento_servico WHERE id_agendamento = ?", [id]);
        agendamento.age_servicos = servicosRows.map(s => s.id_servico);

        return agendamento;
    }

    async atualizar(entidade) {
        const executarTransacao = typeof this.banco?.ExecutaTransacao === "function"
            ? (op) => this.banco.ExecutaTransacao(op)
            : (op) => op();

        return await executarTransacao(async () => {
            let sql = "UPDATE agendamento SET data = ?, age_hora = ?, status = ?, observacao = ?, id_profissional = ?, id_paciente = ?, tipo_agendamento = ?, id_tratamento = ? WHERE id = ?";
            const horaNormalizada = typeof entidade.age_hora === "string" && entidade.age_hora.length === 5
                ? `${entidade.age_hora}:00`
                : (entidade.age_hora || "08:00:00");

            await this.banco.ExecutaComandoNonQuery(sql, [
                entidade.age_data,
                horaNormalizada,
                entidade.age_status,
                entidade.age_observacao,
                entidade.age_id_profissional,
                entidade.age_id_paciente,
                entidade.age_tipo_agendamento,
                entidade.age_id_tratamento || null,
                entidade.age_id
            ]);

            await this.banco.ExecutaComandoNonQuery("DELETE FROM agendamento_servico WHERE id_agendamento = ?", [entidade.age_id]);

            let servicosParaInserir = entidade.age_servicos || [];
            if ((!servicosParaInserir || servicosParaInserir.length === 0) && entidade.age_id_tratamento) {
                const servicosTratamento = await this.banco.ExecutaComando(
                    "SELECT id_servico FROM tratamento_servico WHERE id_tratamento = ?",
                    [entidade.age_id_tratamento]
                );
                servicosParaInserir = servicosTratamento.map(st => st.id_servico);
            }

            if (servicosParaInserir && servicosParaInserir.length > 0) {
                for (let id_servico of servicosParaInserir) {
                    await this.banco.ExecutaComandoNonQuery(
                        "INSERT INTO agendamento_servico (id_agendamento, id_servico) VALUES (?, ?)",
                        [entidade.age_id, id_servico]
                    );
                }
            }
            return true;
        });
    }

    async atualizarStatus(id, status) {
        return await this.banco.ExecutaComandoNonQuery(
            "UPDATE agendamento SET status = ? WHERE id = ?",
            [status, id]
        );
    }

    async excluir(id) {
        return await this.banco.ExecutaComandoNonQuery("DELETE FROM agendamento WHERE id = ?", [id]);
    }
}