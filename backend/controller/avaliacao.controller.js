import AvaliacaoRepository from "../repositories/avaliacao.repository.js";
import AvaliacaoEntity from "../entities/avaliacao.entity.js";

export default class AvaliacaoController {
    #repo;

    constructor(repo = new AvaliacaoRepository()) {
        this.#repo = repo;
    }

    async cadastrar(req, res) {
        try {
            const body = req.body;
            const entidade = new AvaliacaoEntity(
                0, body.ava_dataAvaliacao, body.ava_queixa, body.ava_resultado, body.ava_id_agendamento
            );

            if (!entidade.validar()) {
                return res.status(400).json({ msg: "Parâmetros obrigatórios incorretos ou faltando." });
            }

            // ve se o agendamento ja tem uma avaliação aqui
            const avaliacaoExistente = await this.#repo.obterPorAgendamento(entidade.ava_id_agendamento);
            if (avaliacaoExistente) {
                return res.status(409).json({ msg: "Já existe uma avaliação cadastrada para este agendamento." });
            }

            await this.#repo.gravar(entidade);
            return res.status(201).json({ msg: "Avaliação cadastrada com sucesso!" });
        } catch (error) {
            console.log(error);
            return res.status(500).json({ msg: "Erro interno no servidor ao cadastrar avaliação." });
        }
    }

    async consultar(req, res) {
        try {
            const { paciente, pacienteId, id_paciente, dataInicio, dataFim } = req.query;
            const filtros = {
                paciente: typeof paciente === "string" ? paciente.trim() : "",
                pacienteId: pacienteId || id_paciente || "",
                dataInicio: typeof dataInicio === "string" ? dataInicio : "",
                dataFim: typeof dataFim === "string" ? dataFim : ""
            };

            return res.status(200).json(await this.#repo.listar(filtros));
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
                ava_id: item.ava_id,
                ava_dataAvaliacao: item.ava_dataAvaliacao,
                ava_queixa: item.ava_queixa,
                ava_resultado: item.ava_resultado,
                ava_id_agendamento: item.ava_id_agendamento
            });
        } catch (error) {
            console.log(error);
            return res.status(500).json({ msg: "Erro interno no servidor" });
        }
    }

    async consultarAtendimentosVinculados(req, res) {
        try {
            const avaliacao = await this.#repo.obter(req.params.id);
            if (!avaliacao) return res.status(404).json({ msg: "Registro não encontrado" });

            return res.status(200).json(
                await this.#repo.consultarAtendimentosVinculados(req.params.id),
            );
        } catch (error) {
            console.log(error);
            return res.status(500).json({ msg: "Erro interno no servidor" });
        }
    }

    //buscar a avaliação direto pelo id do agendamento
    async consultarPorAgendamentoId(req, res) {
        try {
            const item = await this.#repo.obterPorAgendamento(req.params.id_agendamento);
            if (!item) return res.status(404).json({ msg: "Nenhuma avaliação encontrada para este agendamento" });

            return res.status(200).json({
                ava_id: item.ava_id,
                ava_dataAvaliacao: item.ava_dataAvaliacao,
                ava_queixa: item.ava_queixa,
                ava_resultado: item.ava_resultado,
                ava_id_agendamento: item.ava_id_agendamento
            });
        } catch (error) {
            console.log(error);
            return res.status(500).json({ msg: "Erro interno no servidor" });
        }
    }

    //buscar avaliações pertencentes a um paciente
    async consultarPorPacienteId(req, res) {
        try {
            const itens = await this.#repo.listarPorPaciente(req.params.id_paciente);
            return res.status(200).json(itens);
        } catch (error) {
            console.log(error);
            return res.status(500).json({ msg: "Erro interno no servidor" });
        }
    }

    async atualizar(req, res) {
        try {
            const body = req.body;
            const entidade = new AvaliacaoEntity(
                body.ava_id, body.ava_dataAvaliacao, body.ava_queixa, body.ava_resultado, body.ava_id_agendamento
            );

            if (!body.ava_id || !entidade.validar()) {
                return res.status(400).json({ msg: "Dados inválidos para atualização." });
            }

            const existe = await this.#repo.obter(body.ava_id);
            if (!existe) return res.status(404).json({ msg: "Registro não encontrado" });

            //  se estiver tentando muda o agendamento para um que ja tem avaliação 
            if (existe.ava_id_agendamento !== entidade.ava_id_agendamento) {
                const avaliacaoExistente = await this.#repo.obterPorAgendamento(entidade.ava_id_agendamento);
                if (avaliacaoExistente) {
                    return res.status(409).json({ msg: "O novo agendamento selecionado já possui uma avaliação." });
                }
            }

            await this.#repo.atualizar(entidade);
            return res.status(200).json({ msg: "Avaliação atualizada com sucesso!" });
        } catch (error) {
            console.log(error);
            return res.status(500).json({ msg: "Erro interno no servidor ao atualizar avaliação." });
        }
    }

    async deletar(req, res) {
        try {
            const atendimentos = await this.#repo.consultarAtendimentosVinculados(req.params.id);
            if (atendimentos.length > 0) {
                return res.status(409).json({
                    msg: `Não é possível excluir esta avaliação porque possui ${atendimentos.length} atendimento(s) vinculado(s).`,
                    atendimentos,
                });
            }

            const excluido = await this.#repo.excluir(req.params.id);
            if (!excluido) return res.status(404).json({ msg: "Registro não encontrado" });
            return res.status(200).json({ msg: "Avaliação deletada com sucesso!" });
        } catch (error) {
            console.log(error);
            if (error.code === "ER_ROW_IS_REFERENCED_2" || error.code === "ER_ROW_IS_REFERENCED") {
                return res.status(409).json({
                    msg: "Não é possível excluir esta avaliação porque ela está vinculada a um atendimento.",
                });
            }
            return res.status(500).json({ msg: "Erro interno no servidor" });
        }
    }
}