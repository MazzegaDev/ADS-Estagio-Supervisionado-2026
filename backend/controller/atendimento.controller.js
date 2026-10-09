import AtendimentoEntity from "../entities/atendimento.entity.js";
import AgendamentoRepository from "../repositories/agendamento.repository.js";
import TratamentoRepository from "../repositories/tratamento.repository.js";
import AtendimentoRepository from "../repositories/atendimento.repository.js";

export default class AtendimentoController {
	#agendamentoRepository;
	#tratamentoRepository;
	#atendimentoRepository;

	constructor() {
		this.#agendamentoRepository = new AgendamentoRepository();
		this.#tratamentoRepository = new TratamentoRepository();
		this.#atendimentoRepository = new AtendimentoRepository();
	}

	async cadastrar(req, res) {
		try {
			const { ate_observacao, ate_data, ate_tipo, age_id, tra_id } = req.body;

			const agendamentoEncontrado = this.#agendamentoRepository.obter(age_id);
			if (!agendamentoEncontrado) {
				return res.status(404).json({ msg: "Agendamento não encontrado" });
			}

			const tratamentoEncontrado = this.#tratamentoRepository.consultarTratamentoPorId(tra_id);
			if (!tratamentoEncontrado) {
				return res.status(404).json({ msg: "Tratamento não encontrado" });
			}

			if (!ate_data) {
				return res.status(404).json({ msg: "Informe a data do atendimento" });
			}
			console.log(ate_data);
			const agora = new Date();
			const ate_horarioInicio = agora.getHours();

			const atendimentoDto = {
				ate_horarioInicio,
				ate_data,
				ate_observacao,
				ate_status: "Não iniciado",
				ate_tipo,
				age_id,
				tra_id,
			};

			const atendimenotEntity = new AtendimentoEntity(
				0,
				atendimentoDto.ate_horarioInicio,
				null,
				atendimentoDto.ate_data,
				atendimentoDto.ate_observacao,
				atendimentoDto.ate_status,
				atendimentoDto.ate_tipo,
				atendimentoDto.age_id,
				atendimentoDto.tra_id,
			);

			const atendimento = this.#atendimentoRepository.cadastrar(atendimenotEntity);
			if (!atendimento) {
				return res.status(500).json({ msg: "Não foi possivel cadastrar o atendimento" });
			}

			return res.status(201).json({ msg: "Atendimento cadastrado" });
		} catch (error) {
			console.log(error);

			if (error.statusCode) {
				return res.status(error.statusCode).json({
					msg: error.message,
				});
			}

			return res.status(500).json({ msg: "Erro interno no servidor" });
		}
	}

	async mudarStatusAtendimento(req, res) {
		try {
			const { id } = req.params;

			const atendimentoEncontrado = await this.#atendimentoRepository.consultarPorId(id);
			if (!atendimentoEncontrado) {
				return res.status(404).json({ msg: "Atendimento não encontrado" });
			}

			if (atendimentoEncontrado.ate_status == "Não iniciado") {
				const dados = {
					ate_id: id,
					ate_status: "Iniciado",
				};

				const atendimentoIniciado = await this.#atendimentoRepository.iniciarAtendimento(dados);
				if (!atendimentoIniciado) {
					return res.status(500).json({ msg: "Não foi possivel iniciar o atendimento" });
				}

				return res.status(201).json({ msg: "Atendimento iniciado" });
			}

			if (atendimentoEncontrado.ate_status == "Iniciado") {
				const dados = {
					ate_id: id,
					ate_status: "Concluido",
				};

				const atendimentoIniciado = await this.#atendimentoRepository.iniciarAtendimento(dados);
				if (!atendimentoIniciado) {
					return res.status(500).json({ msg: "Não foi possivel iniciar o atendimento" });
				}

				return res.status(201).json({ msg: "Atendimento iniciado" });
			}
		} catch (error) {
			console.log(error);

			if (error.statusCode) {
				return res.status(error.statusCode).json({
					msg: error.message,
				});
			}

			return res.status(500).json({ msg: "Erro interno no servidor" });
		}
	}

	async consultar(req, res) {
		try {
			const atendimento = await this.#atendimentoRepository.consultar();

			return res.status(200).json(atendimento);
		} catch (error) {
			console.log(error);

			if (error.statusCode) {
				return res.status(error.statusCode).json({
					msg: error.message,
				});
			}

			return res.status(500).json({ msg: "Erro interno no servidor" });
		}
	}

	async consultarMaisDetalhes(req, res) {
		try {
			const { id } = req.params;

			const atendimento = await this.#atendimentoRepository.consultar();

			const tratamentoDoAtendimento =
				await this.#atendimentoRepository.consultarTratamentoSerivosPorIdAtendimento(id);
			if (!tratamentoDoAtendimento) {
				return res.status(404).json({ msg: "Esse atendimento não possui tratamentos" });
			}

			return res.status(200).json({ atendimento, tratamentoDoAtendimento });
		} catch (error) {
			console.log(error);

			if (error.statusCode) {
				return res.status(error.statusCode).json({
					msg: error.message,
				});
			}

			return res.status(500).json({ msg: "Erro interno no servidor" });
		}
	}

	async deletar(req, res) {
		try {
			const { id } = req.params;

			const atendimentoEncontrado = await this.#atendimentoRepository.consultarPorId(id);
			if (!atendimentoEncontrado) {
				return res.status(404).json({ msg: "Atendimento não encontrado" });
			}

			const deletado = await this.#atendimentoRepository.deletar(id);
			if (!deletado) {
				return res.status(500).json({ msg: "Não foi possivel deletar o atendimento" });
			}

			return res.status(200).json({ msg: "Atendimento deletado" });
		} catch (error) {
			console.log(error);

			if (error.statusCode) {
				return res.status(error.statusCode).json({
					msg: error.message,
				});
			}

			return res.status(500).json({ msg: "Erro interno no servidor" });
		}
	}
}
