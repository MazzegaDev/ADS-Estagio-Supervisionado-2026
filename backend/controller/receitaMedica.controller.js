import ReceitaMedicaRepository from "../repositories/ReceitaMedica.repository.js";
import MedicamentoRepository from "../repositories/medicamento.repository.js";
import PacienteRepository from "../repositories/paciente.repository.js";
import AtendimentoRepository from "../repositories/atendimento.repository.js";
import ReceitaMedicaEntity from "../entities/receitaMedica.entity.js";
import DataBase from "../database/db.js";
import { gerarReceitaPDF } from "../utils/gerarReceitaPDF.js";
import ItensReceitaMedicaEntity from "../entities/itensReceitaMedica.entity.js";
import Log from "../utils/Log.js";

export default class ReceitaMedicaController {
	#receitaRepository;
	#medRepository;
	#pacRepository;
	#atendimentoRepository;
	#log;
	constructor() {
		this.#log = new Log();
		this.#pacRepository = new PacienteRepository();
		this.#medRepository = new MedicamentoRepository();
		this.#receitaRepository = new ReceitaMedicaRepository();
		this.#atendimentoRepository = new AtendimentoRepository();
	}

	async exportarPdf(req, res) {
		try {
			const { id } = req.params;

			const dadosReceita = await this.#receitaRepository.listarReceitaPorId(id);

			if (!dadosReceita) {
				return res.status(404).json({
					msg: "Receita não encontrada",
				});
			}

			const receita = await this.#receitaRepository.obterItensDaReceita(id);

			if (!receita || receita.length === 0) {
				return res.status(404).json({
					msg: "Itens da receita não encontrados",
				});
			}

			const dadosPDF = {
				data: dadosReceita.reme_data,
				paciente: dadosReceita.pac_id.pac_nome,

				usoExterno: receita.filter((item) => item.med_id.med_tipo === "Externo"),

				usoInterno: receita.filter((item) => item.med_id.med_tipo === "Interno"),
			};

			const pdf = await gerarReceitaPDF(dadosPDF);

			const nomePaciente = String(dadosReceita.pac_id?.pac_nome || "Paciente")
				.normalize("NFD")
				.replace(/[\u0300-\u036f]/g, "")
				.replace(/[^a-zA-Z0-9_-]/g, "_");

			res.setHeader("Content-Type", "application/pdf");

			res.setHeader("Content-Disposition", `attachment; filename="Receita_${nomePaciente}.pdf"`);

			res.send(Buffer.from(pdf));

			this.#log.gerarLog(
				req.usuarioLogado?.usu_id,
				"EXPORTAR",
				"RECEITA MEDICA",
				id,
				"Foi gerado um PDF da receita medica de id: " + id,
			);
		} catch (error) {
			console.log(error);

			return res.status(500).json({
				msg: "Erro interno",
			});
		}
	}

	async criarReceitaMedica(req, res) {
		let banco = new DataBase();
		try {
			//Os primeiros dois dados são da receita medica, os outros sao do itensReceita
			const { ate_id, pac_id, itreme_dosagem, itreme_observacao, itreme_tempoConsumo, med_id } =
				req.body;

			//Validando receita medica

			if (!pac_id) {
				return res.status(400).json({ msg: "Informe o paciente da receita médica." });
			}

			const pacienteEncontrado = await this.#pacRepository.obter(pac_id);
			if (!pacienteEncontrado) {
				return res.status(404).json({ msg: "Paciente não encontrado" });
			}

			if (!ate_id) {
				return res.status(400).json({ msg: "Informe o atendimento concluído da receita médica." });
			}

			const atendimentoEncontrado = await this.#atendimentoRepository.consultarPorId(ate_id);
			if (!atendimentoEncontrado) {
				return res.status(404).json({ msg: "Atendimento não encontrado." });
			}

			const idPacienteAtendimento = atendimentoEncontrado.tra_id?.pac_id?.pac_id;
			if (idPacienteAtendimento && String(idPacienteAtendimento) !== String(pac_id)) {
				return res.status(400).json({ msg: "O atendimento selecionado não pertence ao paciente informado." });
			}

			if (atendimentoEncontrado.ate_status !== "Concluido") {
				return res.status(400).json({ msg: "Apenas atendimentos concluídos podem ter receita médica vinculada." });
			}

			const receitaExistente = await this.#receitaRepository.consultarReceitaPorAtendimentoId(ate_id);
			if (receitaExistente) {
				return res.status(400).json({ msg: "Já existe uma receita médica vinculada a este atendimento." });
			}

			//Validando itensReceita
			if (!Array.isArray(itreme_dosagem) || itreme_dosagem === 0) {
				return res.status(400).json({ msg: "Informe pelo menos a dosagem de um medicamento" });
			}

			if (!Array.isArray(med_id) || med_id.length === 0) {
				return res.status(400).json({
					msg: "Informe pelo menos um medicamento.",
				});
			}

			if (!Array.isArray(itreme_tempoConsumo) || itreme_tempoConsumo.length === 0) {
				return res.status(400).json({
					msg: "Informe pelo menos um tempo de consumo.",
				});
			}

			//Valida cada elemento no array da dosagem
			let dosagemValidada = [];
			for (const dos of itreme_dosagem) {
				if (dos <= 0) {
					return res.status(400).json({ msg: "A dosagem não pode ser menos que 0" });
				}

				dosagemValidada.push(dos);
			}

			let medicamentosValidos = [];
			for (const med of med_id) {
				const medicamentoEncontrado = await this.#medRepository.obter(med);
				if (!medicamentoEncontrado) {
					return res.status(404).json({ msg: "Medicamento não encontrado" });
				}

				medicamentosValidos.push(med);
			}

			let observacaoValidada = [];
			for (const observacao of itreme_observacao) {
				if (!observacao) {
					return res
						.status(400)
						.json({ msg: "Informe uma orientação de consumo para o medicamento" });
				}
				observacaoValidada.push(observacao);
			}

			//Verificar se o array de dosagem bate com o array de medicamentos e de tempo consumo
			if (
				medicamentosValidos.length !== dosagemValidada.length ||
				medicamentosValidos.length !== itreme_tempoConsumo.length ||
				medicamentosValidos.length !== observacaoValidada.length
			) {
				return res.status(400).json({
					msg: "Cada medicamento deve possuir uma dosagem, tempo de consumo e orientação de uso",
				});
			}

			const idReceita = await banco.ExecutaTransacao(async () => {
				const data = new Date();
				const dataCriacaoReceita = [
					data.getFullYear(),
					String(data.getMonth() + 1).padStart(2, "0"),
					String(data.getDate()).padStart(2, "0"),
				].join("-");
				const dataReceita = {
					ate_id,
					pac_id: pacienteEncontrado.pac_id,
					reme_data: dataCriacaoReceita,
				};

				const receitaMedicaEntity = new ReceitaMedicaEntity(
					0,
					dataReceita.reme_data,
					dataReceita.ate_id,
					dataReceita.pac_id,
				);

				const idReceita =
					await this.#receitaRepository.criarReceitaMedica(receitaMedicaEntity);

				if (!idReceita) {
					throw new Error("Ocorreu um erro ao criar a receita medica.");
				}

				for (let i = 0; i < medicamentosValidos.length; i++) {
					const dataItensReceita = {
						itreme_dosagem: dosagemValidada[i],
						itreme_observacao: observacaoValidada[i],
						itreme_tempoConsumo: itreme_tempoConsumo[i],
						reme_id: idReceita,
						med_id: medicamentosValidos[i],
					};

					const itensReceita = new ItensReceitaMedicaEntity(
						0,
						dataItensReceita.itreme_dosagem,
						dataItensReceita.itreme_observacao,
						dataItensReceita.itreme_tempoConsumo,
						dataItensReceita.reme_id,
						dataItensReceita.med_id,
					);
					console.log("ITEM RECEITA:", dataItensReceita);
					const itensReceitaMedica =
						await this.#receitaRepository.criarItensDaReceita(itensReceita);

					if (!itensReceitaMedica) {
						throw new Error("Não foi possível criar os itens da receita médica.");
					}
				}

				return idReceita;
			});

			this.#log.gerarLog(
				req.usuarioLogado?.usu_id,
				"CRIAR",
				"RECEITA MEDICA",
				idReceita,
				"Uma novo receita medica foi cadastrada no sistema para o paciente: " +
					pacienteEncontrado.pac_nome,
			);

			return res.status(201).json({ msg: "Receita medica criada com sucesso!" });
		} catch (error) {
			console.log(error);
			return res.status(500).json({ msg: "Erro interno no servidor" });
		}
	}

	async consutarReceitas(req, res) {
		try {
			const receitas = await this.#receitaRepository.consultarReceitas();

			return res.status(200).json(receitas);
		} catch (error) {
			console.log(error);
			return res.status(500).json({ msg: "Erro interno" });
		}
	}

	async consutarReceitaCompletaPorId(req, res) {
		try {
			const { id } = req.params;

			const receita = await this.#receitaRepository.listarReceitaPorId(id);

			if (!receita) {
				return res.status(404).json({ msg: "Receita não encontrada" });
			}

			const itens = await this.#receitaRepository.obterItensDaReceita(id);

			return res.status(200).json({ receita, itens });
		} catch (error) {
			console.log(error);
			return res.status(500).json({ msg: "Erro interno" });
		}
	}

	async alterarItensReceita(req, res) {
		let banco = new DataBase();
		try {
			const { reme_id, itreme_dosagem, itreme_tempoConsumo, itreme_observacao, med_id, id } =
				req.body;

			//Validando itensReceita
			if (!Array.isArray(itreme_dosagem) || itreme_dosagem === 0) {
				return res.status(400).json({ msg: "Informe pelo menos a dosagem de um medicamento" });
			}

			if (!Array.isArray(med_id) || med_id.length === 0) {
				return res.status(400).json({
					msg: "Informe pelo menos um medicamento.",
				});
			}

			if (!Array.isArray(itreme_tempoConsumo) || itreme_tempoConsumo.length === 0) {
				return res.status(400).json({
					msg: "Informe pelo menos um tempo de consumo.",
				});
			}

			//Valida cada elemento no array da dosagem
			let dosagemValidada = [];
			for (const dos of itreme_dosagem) {
				if (dos <= 0) {
					return res.status(400).json({ msg: "A dosagem não pode ser menos que 0" });
				}

				dosagemValidada.push(dos);
			}

			let medicamentosValidos = [];
			for (const med of med_id) {
				const medicamentoEncontrado = await this.#medRepository.obter(med);
				if (!medicamentoEncontrado) {
					return res.status(404).json({ msg: "Medicamento não encontrado" });
				}

				medicamentosValidos.push(med);
			}

			let observacaoValidada = [];
			for (const observacao of itreme_observacao) {
				if (!observacao) {
					return res
						.status(400)
						.json({ msg: "Informe uma orientação de consumo para o medicamento" });
				}
				observacaoValidada.push(observacao);
			}

			//Verificar se o array de dosagem bate com o array de medicamentos e de tempo consumo
			if (
				medicamentosValidos.length !== dosagemValidada.length ||
				medicamentosValidos.length !== itreme_tempoConsumo.length ||
				medicamentosValidos.length !== observacaoValidada.length
			) {
				return res.status(400).json({
					msg: "Cada medicamento deve possuir uma dosagem, tempo de consumo e orientação de uso",
				});
			}

			await banco.ExecutaTransacao(async () => {
				const itensReceitaMedicaEncontrada =
					await this.#receitaRepository.obterItensDaReceita(reme_id);
				for (const itenReceitaMedica of itensReceitaMedicaEncontrada) {
					const itensDeletado = await this.#receitaRepository.deletarItensReceita(
						itenReceitaMedica.itreme_id,
					);
					if (!itensDeletado) {
						throw new Error("Não foi possivel deletar os itens antigos");
					}
				}

				for (let i = 0; i < medicamentosValidos.length; i++) {
					const dataItensReceita = {
						itreme_dosagem: dosagemValidada[i],
						itreme_observacao: observacaoValidada[i],
						itreme_tempoConsumo: itreme_tempoConsumo[i],
						reme_id,
						med_id: medicamentosValidos[i],
					};

					const itensReceita = new ItensReceitaMedicaEntity(
						0,
						dataItensReceita.itreme_dosagem,
						dataItensReceita.itreme_observacao,
						dataItensReceita.itreme_tempoConsumo,
						dataItensReceita.reme_id,
						dataItensReceita.med_id,
					);
					const itensReceitaMedica =
						await this.#receitaRepository.criarItensDaReceita(itensReceita);

					if (!itensReceitaMedica) {
						throw new Error("Não foi possível criar os itens da receita médica.");
					}
				}
			});

			this.#log.gerarLog(
				req.usuarioLogado.usu_id,
				"ALTERAR",
				"ITENS DA RECEITA MEDICA",
				id,
				"Uma novo receita medica foi teve seus itens alterados no sistema",
			);

			return res.status(200).json({ msg: "Itens da receita medica alterados com sucesso!" });
		} catch (error) {
			console.log(error);
			return res.status(500).json({ msg: "Erro interno" });
		}
	}

	async deletar(req, res) {
		try {
			const { id } = req.params;

			const receita = await this.#receitaRepository.listarReceitaPorId(id);
			if (!receita) {
				return res.status(404).json({ msg: "Receita medica não encontrada" });
			}

			const deletar = await this.#receitaRepository.deletar(id);
			if (!deletar) {
				return res.status(500).json({ msg: "Não foi possivel deletar a receita medica" });
			}

			return res.status(200).json({ msg: "Receita deletada" });
		} catch (error) {
			console.log(error);
			return req.status(500).json({ msg: "Erro interno" });
		}
	}
}
