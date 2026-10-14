import AgendamentoRepository from "../repositories/agendamento.repository.js";
import AgendamentoEntity from "../entities/agendamento.entity.js";

export default class AgendamentoController {
    #repo;

    constructor(repo = new AgendamentoRepository()) {
        this.#repo = repo;
    }

    async cadastrar(req, res) {
        try {
            const body = req.body;
            const statusPadrao = body.age_status || "Agendado"; 
            
            const entidade = new AgendamentoEntity(
                0, body.age_data, statusPadrao, body.age_observacao, 
                body.age_id_profissional, body.age_id_paciente, body.age_servicos
            );
            
            if (!entidade.validar()) return res.status(400).json({ msg: "Parâmetros obrigatórios incorretos ou faltando." });

            await this.#repo.gravar(entidade);
            return res.status(201).json({ msg: "Agendamento cadastrado com sucesso" });
        } catch (error) {
            console.log(error);
            return res.status(500).json({ msg: "Erro interno no servidor" });
        }
    }

    async consultar(req, res) {
        try {
            return res.status(200).json(await this.#repo.listar());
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
                age_status: item.age_status,
                age_observacao: item.age_observacao,
                age_id_profissional: item.age_id_profissional,
                age_id_paciente: item.age_id_paciente,
                age_servicos: item.age_servicos
            });
        } catch (error) {
            console.log(error);
            return res.status(500).json({ msg: "Erro interno no servidor" });
        }
    }

    async atualizar(req, res) {
        try {
            const body = req.body;
            const entidade = new AgendamentoEntity(
                body.age_id, body.age_data, body.age_status, body.age_observacao, 
                body.age_id_profissional, body.age_id_paciente, body.age_servicos
            );

            if (!body.age_id || !entidade.validar()) return res.status(400).json({ msg: "Dados inválidos para atualização." });
            if (!await this.#repo.obter(body.age_id)) return res.status(404).json({ msg: "Registro não encontrado" });

            await this.#repo.atualizar(entidade);
            return res.status(200).json({ msg: "Agendamento atualizado com sucesso" });
        } catch (error) {
            console.log(error);
            return res.status(500).json({ msg: "Erro interno no servidor" });
        }
    }

    async deletar(req, res) {
        try {
            const excluido = await this.#repo.excluir(req.params.id);
            if (!excluido) return res.status(404).json({ msg: "Registro não encontrado" });
            return res.status(200).json({ msg: "Agendamento deletado" });
        } catch (error) {
            console.log(error);
            if (error.code === "ER_ROW_IS_REFERENCED_2" || error.errno === 1451) {
                return res.status(400).json({
                    msg: "Não é possível excluir este agendamento pois ele possui vínculos (como atendimento ou avaliação). Recomendamos alterar o status para 'Cancelado'."
                });
            }
            return res.status(500).json({ msg: "Erro interno no servidor" });
        }
    }
}