import AgendamentoRepository from "../repositories/agendamento.repository.js";
import AgendamentoEntity from "../entities/agendamento.entity.js";
import TratamentoRepository from "../repositories/tratamento.repository.js";

export default class AgendamentoController {
    #repo;
    #tratamentoRepo;

    constructor(repo = new AgendamentoRepository(), tratamentoRepo = new TratamentoRepository()) {
        this.#repo = repo;
        this.#tratamentoRepo = tratamentoRepo;
    }

    async cadastrar(req, res) {
        try {
            const body = req.body;
            const statusPadrao = body.age_status || "Agendado"; 
            const idTratamento = body.age_id_tratamento || body.id_tratamento || null;

            if (idTratamento) {
                const tratamento = await this.#tratamentoRepo.consultarTratamentoPorId(idTratamento);
                if (!tratamento) {
                    return res.status(404).json({ msg: "Tratamento vinculado não encontrado." });
                }
                const pacienteTratamentoId = tratamento.pac_id?.pac_id ?? tratamento.pac_id ?? tratamento.id_paciente;
                if (String(pacienteTratamentoId) !== String(body.age_id_paciente)) {
                    return res.status(400).json({ msg: "O tratamento selecionado não pertence ao paciente informado." });
                }
            }

            const entidade = new AgendamentoEntity(
                0, body.age_data, statusPadrao, body.age_observacao, 
                body.age_id_profissional, body.age_id_paciente,
                body.age_tipo_agendamento,
                body.age_servicos || [],
                idTratamento,
                body.age_hora
            );
            
            if (!entidade.validar()) return res.status(400).json({ msg: "Parâmetros obrigatórios incorretos ou faltando." });

            const ocupado = await this.#repo.verificarDisponibilidade(
                entidade.age_id_profissional,
                entidade.age_data,
                entidade.age_hora,
                null,
                entidade.age_tipo_agendamento
            );
            if (ocupado) {
                return res.status(409).json({
                    msg: "Este profissional já possui um agendamento ou bloqueio ativo para este horário."
                });
            }

            await this.#repo.gravar(entidade);
            return res.status(201).json({ msg: "Agendamento cadastrado com sucesso" });
        } catch (error) {
            console.log(error);
            return res.status(500).json({ msg: "Erro interno no servidor" });
        }
    }

    async consultar(req, res) {
        try {
            const status = typeof req.query.status === "string" ? req.query.status : "";
            return res.status(200).json(await this.#repo.listar(status));
        } catch (error) {
            console.log(error);
            return res.status(500).json({ msg: "Erro interno no servidor" });
        }
    }

    async consultarConflitosDoDia(req, res) {
        try {
            const idProfissional = Number(req.query.id_profissional);
            const data = req.query.data;
            const dataConvertida = typeof data === "string"
                ? new Date(`${data}T00:00:00.000Z`)
                : null;
            const dataValida = typeof data === "string"
                && /^\d{4}-\d{2}-\d{2}$/.test(data)
                && !Number.isNaN(dataConvertida.getTime())
                && dataConvertida.toISOString().slice(0, 10) === data;

            if (!Number.isInteger(idProfissional) || idProfissional <= 0 || !dataValida) {
                return res.status(400).json({ msg: "Profissional e data válidos são obrigatórios." });
            }

            const agendamentos = await this.#repo.buscarAgendamentosAtivosPorDia(idProfissional, data);
            return res.status(200).json(agendamentos);
        } catch (error) {
            console.log(error);
            return res.status(500).json({ msg: "Erro interno no servidor" });
        }
    }

    async consultarPorId(req, res) {
        try {
            const item = await this.#repo.obter(req.params.id);
            if (!item) return res.status(404).json({ msg: "Registro não encontrado" });
            
            return res.status(200).json({
                age_id: item.age_id,
                age_data: item.age_data,
                age_hora: item.age_hora,
                age_status: item.age_status,
                age_tipo_agendamento: item.age_tipo_agendamento,
                age_observacao: item.age_observacao,
                age_id_profissional: item.age_id_profissional,
                age_id_paciente: item.age_id_paciente,
                age_id_tratamento: item.age_id_tratamento,
                tratamento_nome: item.tratamento_nome,
                tratamento_valor_total: item.tratamento_valor_total,
                tratamento_quantidade_sessoes: item.tratamento_quantidade_sessoes,
                age_servicos: item.age_servicos
            });
        } catch (error) {
            console.log(error);
            return res.status(500).json({ msg: "Erro interno no servidor" });
        }
    }

    async atualizarStatus(req, res) {
        try {
            const id = Number(req.params.id);
            const status = req.body?.age_status;
            const statusPermitidos = ["Agendado", "Cancelado", "Finalizado", "Pendente", "Faltou"];

            if (!Number.isInteger(id) || id <= 0 || !statusPermitidos.includes(status)) {
                return res.status(400).json({ msg: "Agendamento e status válidos são obrigatórios." });
            }

            const agendamento = await this.#repo.obter(id);
            if (!agendamento) return res.status(404).json({ msg: "Registro não encontrado" });

            if (!["Cancelado", "Faltou"].includes(status)) {
                const ocupado = await this.#repo.verificarDisponibilidade(
                    agendamento.age_id_profissional,
                    agendamento.age_data,
                    agendamento.age_hora,
                    id,
                    agendamento.age_tipo_agendamento
                );
                if (ocupado) {
                    return res.status(409).json({
                        msg: "Este profissional já possui um agendamento ou bloqueio ativo para este horário."
                    });
                }
            }

            await this.#repo.atualizarStatus(id, status);
            return res.status(200).json({ msg: "Status do agendamento atualizado com sucesso." });
        } catch (error) {
            console.log(error);
            return res.status(500).json({ msg: "Erro interno no servidor" });
        }
    }

    async atualizar(req, res) {
        try {
            const body = req.body;
            const idTratamento = body.age_id_tratamento || body.id_tratamento || null;

            if (idTratamento) {
                const tratamento = await this.#tratamentoRepo.consultarTratamentoPorId(idTratamento);
                if (!tratamento) {
                    return res.status(404).json({ msg: "Tratamento vinculado não encontrado." });
                }
                const pacienteTratamentoId = tratamento.pac_id?.pac_id ?? tratamento.pac_id ?? tratamento.id_paciente;
                if (String(pacienteTratamentoId) !== String(body.age_id_paciente)) {
                    return res.status(400).json({ msg: "O tratamento selecionado não pertence ao paciente informado." });
                }
            }
            //a
            const entidade = new AgendamentoEntity(
                body.age_id, body.age_data, body.age_status, body.age_observacao, 
                body.age_id_profissional, body.age_id_paciente, 
                body.age_tipo_agendamento,
                body.age_servicos || [],
                idTratamento,
                body.age_hora
            );

            if (!body.age_id || !entidade.validar()) return res.status(400).json({ msg: "Dados inválidos para atualização." });
            if (!await this.#repo.obter(body.age_id)) return res.status(404).json({ msg: "Registro não encontrado" });

            if (!["Cancelado", "Faltou"].includes(entidade.age_status)) {
                const ocupado = await this.#repo.verificarDisponibilidade(
                    entidade.age_id_profissional,
                    entidade.age_data,
                    entidade.age_hora,
                    entidade.age_id,
                    entidade.age_tipo_agendamento
                );
                if (ocupado) {
                    return res.status(409).json({
                        msg: "Este profissional já possui um agendamento ou bloqueio ativo para este horário."
                    });
                }
            }

            await this.#repo.atualizar(entidade);
            return res.status(200).json({ msg: "Agendamento atualizado com sucesso" });
        } catch (error) {
            console.log(error);
            return res.status(500).json({ msg: "Erro interno no servidor" });
        }
    }

    async deletar(req, res) {
        //Bloquear exclusão física de agendamentos
        try {
            return res.status(403).json({
                msg: "Não é permitido apagar. Por favor, edite e mude o status para Cancelado ou Faltou"
            });
        } catch (error) {
            console.log(error);
            return res.status(500).json({ msg: "Erro interno no servidor" });
        }
    }
}