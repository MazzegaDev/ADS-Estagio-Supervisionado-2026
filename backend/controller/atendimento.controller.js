import AtendimentoEntity from "../entities/atendimento.entity.js";
import AgendamentoRepository from "../repositories/agendamento.repository.js";
import TratamentoRepository from "../repositories/tratamento.repository.js";
import AtendimentoRepository from "../repositories/atendimento.repository.js";
import AvaliacaoRepository from "../repositories/avaliacao.repository.js";

export default class AtendimentoController {
	#agendamentoRepository;
	#tratamentoRepository;
	#atendimentoRepository;
	#avaliacaoRepository;

	constructor(
		agendamentoRepository = new AgendamentoRepository(),
		tratamentoRepository = new TratamentoRepository(),
		atendimentoRepository = new AtendimentoRepository(),
		avaliacaoRepository = new AvaliacaoRepository(),
	) {
		this.#agendamentoRepository = agendamentoRepository;
		this.#tratamentoRepository = tratamentoRepository;
		this.#atendimentoRepository = atendimentoRepository;
		this.#avaliacaoRepository = avaliacaoRepository;
	}

	async cadastrar(req, res) {
		try {
			const { ate_observacao, ate_data, ate_tipo, age_id, ava_id, id_avaliacao } = req.body;
			let { tra_id } = req.body;
			const avaliacaoId = ava_id || id_avaliacao;

			if (!avaliacaoId) {
				return res.status(400).json({ msg: "Crie uma avaliação para este paciente antes de iniciar o atendimento." });
			}

			if (!["Consulta", "Retorno"].includes(ate_tipo)) {
				return res.status(400).json({ msg: "Informe um tipo de atendimento válido." });
			}

			const agendamentoEncontrado = await this.#agendamentoRepository.obter(age_id);
			if (!agendamentoEncontrado) {
				return res.status(404).json({ msg: "Agendamento não encontrado" });
			}

			const atendimentosExistentes =
				await this.#atendimentoRepository.consultarPorAgendamento(age_id);
			const consultaConcluida = atendimentosExistentes.some(
				(item) => item.ate_tipo === "Consulta" && item.ate_status === "Concluido",
			);
			const retornoExistente = atendimentosExistentes.some(
				(item) => item.ate_tipo === "Retorno",
			);

			if (ate_tipo === "Retorno") {
				if (!consultaConcluida) {
					return res.status(400).json({
						msg: "Só é possível cadastrar um retorno após a conclusão de uma consulta.",
					});
				}
				if (retornoExistente) {
					return res.status(409).json({
						msg: "Este agendamento já possui um retorno cadastrado.",
					});
				}
			} else if (atendimentosExistentes.length > 0) {
				return res.status(409).json({ msg: "Este agendamento já possui um atendimento cadastrado." });
			}

			// Usa o tratamento do agendamento apenas quando nenhum tratamento foi selecionado.
			if (!tra_id && agendamentoEncontrado.age_id_tratamento) {
				tra_id = agendamentoEncontrado.age_id_tratamento;
			}

			const tratamentoEncontrado =
				await this.#tratamentoRepository.consultarTratamentoPorId(tra_id);
			if (!tratamentoEncontrado) {
				return res.status(404).json({ msg: "Tratamento não encontrado" });
			}

			const avaliacaoEncontrada = await this.#avaliacaoRepository.obter(avaliacaoId);
			if (!avaliacaoEncontrada) {
				return res.status(404).json({ msg: "Avaliação não encontrada" });
			}

			const agendamentoAvaliacao = await this.#agendamentoRepository.obter(avaliacaoEncontrada.ava_id_agendamento);
			const pacienteAvaliacao = agendamentoAvaliacao
				? (agendamentoAvaliacao.age_id_paciente || agendamentoAvaliacao.id_paciente)
				: null;
			const pacienteAgendamento = agendamentoEncontrado.age_id_paciente || agendamentoEncontrado.id_paciente;
			const pacienteTratamento = tratamentoEncontrado.id_paciente || (tratamentoEncontrado.pac_id?.pac_id ?? tratamentoEncontrado.pac_id);

			if (pacienteAvaliacao && pacienteAgendamento && String(pacienteAvaliacao) !== String(pacienteAgendamento)) {
				return res.status(400).json({ msg: "A avaliação selecionada não pertence ao paciente informado." });
			}

			if (pacienteAgendamento && pacienteTratamento && String(pacienteAgendamento) !== String(pacienteTratamento)) {
				return res.status(400).json({ msg: "O paciente do agendamento deve ser o mesmo do tratamento." });
			}

			if (!ate_data) {
				return res.status(404).json({ msg: "Informe a data do atendimento" });
			}

			const agora = new Date();
			const horaFormatada = [
				String(agora.getHours()).padStart(2, "0"),
				String(agora.getMinutes()).padStart(2, "0"),
				String(agora.getSeconds()).padStart(2, "0"),
			].join(":");

			let dataBase = String(ate_data || "").split("T")[0];
			if (!/^\d{4}-\d{2}-\d{2}$/.test(dataBase)) {
				dataBase = [
					agora.getFullYear(),
					String(agora.getMonth() + 1).padStart(2, "0"),
					String(agora.getDate()).padStart(2, "0"),
				].join("-");
			}

			const ate_horarioInicio = `${dataBase} ${horaFormatada}`;

			const atendimentoDto = {
				ate_horarioInicio,
				ate_data,
				ate_observacoes: ate_observacao,
				ate_status: "Não iniciado",
				ate_tipo,
				age_id,
				tra_id,
				ava_id: avaliacaoId,
			};

			const atendimentoEntity = new AtendimentoEntity(
				0,
				atendimentoDto.ate_horarioInicio,
				null,
				atendimentoDto.ate_observacoes,
				atendimentoDto.ate_data,
				atendimentoDto.ate_tipo,
				atendimentoDto.ate_status,
				atendimentoDto.age_id,
				atendimentoDto.tra_id,
				atendimentoDto.ava_id,
			);

			const atendimento = await this.#atendimentoRepository.cadastrar(atendimentoEntity);
			if (!atendimento) {
				return res.status(500).json({ msg: "Não foi possivel cadastrar o atendimento" });
			}

			return res.status(201).json({ msg: "Atendimento cadastrado" });
		} catch (error) {
			console.log(error);

			if (error.code === "ER_DUP_ENTRY" && String(error.message || error.sqlMessage).includes("id_agendamento")) {
				return res.status(409).json({ msg: "Este agendamento já possui um atendimento cadastrado." });
			}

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

			const agora = new Date();
			const horaFormatada = [
				String(agora.getHours()).padStart(2, "0"),
				String(agora.getMinutes()).padStart(2, "0"),
				String(agora.getSeconds()).padStart(2, "0"),
			].join(":");
			const dataBase = [
				agora.getFullYear(),
				String(agora.getMonth() + 1).padStart(2, "0"),
				String(agora.getDate()).padStart(2, "0"),
			].join("-");
			const timestampAtual = `${dataBase} ${horaFormatada}`;

			if (atendimentoEncontrado.ate_status == "Não iniciado") {
				const dados = {
					ate_id: id,
					ate_status: "Iniciado",
					ate_horarioInicio: timestampAtual,
				};

				const atendimentoIniciado = await this.#atendimentoRepository.iniciarAtendimento(dados);
				if (!atendimentoIniciado) {
					return res.status(500).json({ msg: "Não foi possivel iniciar o atendimento" });
				}

				return res.status(200).json({ msg: "Atendimento iniciado" });
			}

			if (atendimentoEncontrado.ate_status == "Iniciado") {
				const dados = {
					ate_id: id,
					ate_status: "Concluido",
					ate_horarioFim: timestampAtual,
				};

				const atendimentoIniciado = await this.#atendimentoRepository.iniciarAtendimento(dados);
				if (!atendimentoIniciado) {
					return res.status(500).json({ msg: "Não foi possivel concluir o atendimento" });
				}

				return res.status(200).json({ msg: "Atendimento concluído" });
			}

			return res.status(400).json({
				msg: `Não é possível alterar o status de um atendimento com status '${atendimentoEncontrado.ate_status}'.`,
			});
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

	async alterar(req, res) {
		try {
			const {
				ate_observacao,
				ate_data,
				ate_tipo,
				age_id,
				tra_id,
				ate_id,
				ava_id,
				id_avaliacao,
			} = req.body;
			const avaliacaoId = ava_id || id_avaliacao;

			if (!ate_id || !ate_data || !ate_tipo || !age_id || !tra_id) {
				return res.status(400).json({ msg: "Informe os dados obrigatórios do atendimento" });
			}

			if (!avaliacaoId) {
				return res.status(400).json({ msg: "Informe a avaliação vinculada ao atendimento" });
			}

			const atendimentoEncontrado = await this.#atendimentoRepository.consultarPorId(ate_id);
			if (!atendimentoEncontrado) {
				return res.status(404).json({ msg: "Atendimento não encontrado" });
			}

			const agendamentoEncontrado = await this.#agendamentoRepository.obter(age_id);
			if (!agendamentoEncontrado) {
				return res.status(404).json({ msg: "Agendamento não encontrado" });
			}

			const tratamentoEncontrado =
				await this.#tratamentoRepository.consultarTratamentoPorId(tra_id);
			if (!tratamentoEncontrado) {
				return res.status(404).json({ msg: "Tratamento não encontrado" });
			}

			const avaliacaoEncontrada = await this.#avaliacaoRepository.obter(avaliacaoId);
			if (!avaliacaoEncontrada) {
				return res.status(404).json({ msg: "Avaliação não encontrada" });
			}

			const agendamentoAvaliacao = await this.#agendamentoRepository.obter(avaliacaoEncontrada.ava_id_agendamento);
			const pacienteAvaliacao = agendamentoAvaliacao
				? (agendamentoAvaliacao.age_id_paciente || agendamentoAvaliacao.id_paciente)
				: null;
			const pacienteAgendamento = agendamentoEncontrado.age_id_paciente || agendamentoEncontrado.id_paciente;
			const pacienteTratamento = tratamentoEncontrado.id_paciente || (tratamentoEncontrado.pac_id?.pac_id ?? tratamentoEncontrado.pac_id);

			if (pacienteAvaliacao && pacienteAgendamento && String(pacienteAvaliacao) !== String(pacienteAgendamento)) {
				return res.status(400).json({ msg: "A avaliação selecionada não pertence ao paciente informado." });
			}

			if (pacienteAgendamento && pacienteTratamento && String(pacienteAgendamento) !== String(pacienteTratamento)) {
				return res.status(400).json({ msg: "O paciente do agendamento deve ser o mesmo do tratamento." });
			}

			const atendimentoAtualizado = await this.#atendimentoRepository.atualizar({
				ate_id,
				ate_data,
				ate_observacoes: ate_observacao,
				ate_tipo,
				age_id,
				tra_id,
				ava_id: avaliacaoId,
			});

			if (!atendimentoAtualizado) {
				return res.status(500).json({ msg: "Não foi possível atualizar o atendimento" });
			}

			return res.status(200).json({ msg: "Atendimento atualizado com sucesso" });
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
			const pacienteId = req.query.pacienteId || req.query.id_paciente || null;
			const status = req.query.status || null;

			const atendimento = await this.#atendimentoRepository.consultar({
				pacienteId,
				status,
			});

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

			const atendimentoEncontrado = await this.#atendimentoRepository.consultarPorId(id);
			if (!atendimentoEncontrado) {
				return res.status(404).json({ msg: "Atendimento não encontrado" });
			}

			let tratamentoDoAtendimento =
				await this.#atendimentoRepository.consultarTratamentoSerivosPorIdAtendimento(id);

			if (!tratamentoDoAtendimento && atendimentoEncontrado.tra_id) {
				tratamentoDoAtendimento = {
					tra_id: atendimentoEncontrado.tra_id.tra_id,
					tra_nome: atendimentoEncontrado.tra_id.tra_nome,
					tra_quantidadeSessoes: atendimentoEncontrado.tra_id.tra_quantidadeSessoes,
					tra_valorTotal: atendimentoEncontrado.tra_id.tra_valorTotal,
					servicos: [],
				};
			}

			if (!tratamentoDoAtendimento) {
				return res.status(404).json({ msg: "Esse atendimento não possui tratamentos" });
			}

			return res.status(200).json({
				atendimento: [atendimentoEncontrado],
				tratamentoDoAtendimento,
			});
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
