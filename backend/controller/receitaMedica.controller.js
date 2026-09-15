import ReceitaMedicaRepository from "../repositories/ReceitaMedica.repository.js";
import MedicamentoRepository from "../repositories/medicamento.repository.js";

export default class ReceitaMedicaController {
	#receitaRepository;
	#medRepository;

	constructor() {
		this.#medRepository = new MedicamentoRepository();
		this.#receitaRepository = new ReceitaMedicaRepository();
	}

	async criarReceitaMedica(req, res) {
		try {
			const { ate_id, itreme_quantidade, itreme_dosagem, med_id } = req.body;
			const quantidade = Number(itreme_quantidade);

			if (!ate_id || !Number.isInteger(quantidade) || quantidade <= 0) {
				return res.status(400).json({ msg: "Informe o atendimento e uma quantidade válida." });
			}
			if (!Array.isArray(itreme_dosagem) || !itreme_dosagem.length) {
				return res.status(400).json({ msg: "Informe pelo menos a dosagem de um medicamento" });
			}
			if (!Array.isArray(med_id) || !med_id.length || med_id.length !== itreme_dosagem.length) {
				return res.status(400).json({ msg: "Cada medicamento deve possuir uma dosagem" });
			}

			for (const dosagem of itreme_dosagem) {
				if (!Number.isFinite(Number(dosagem)) || Number(dosagem) <= 0) {
					return res.status(400).json({ msg: "A dosagem deve ser maior que zero." });
				}
			}

			for (const id of med_id) {
				if (!(await this.#medRepository.obter(id))) {
					return res.status(404).json({ msg: "Medicamento não encontrado" });
				}
			}

			const data = new Date();
			const dataCriacao = [data.getFullYear(), String(data.getMonth() + 1).padStart(2, "0"), String(data.getDate()).padStart(2, "0")].join("-");
			const idReceita = await this.#receitaRepository.criarReceitaMedica({ ate_id, reme_data: dataCriacao });

			for (let i = 0; i < med_id.length; i++) {
				await this.#receitaRepository.criarItensDaReceita({
					itreme_quantidade: quantidade,
					itreme_dosagem: Number(itreme_dosagem[i]),
					reme_id: idReceita,
					med_id: med_id[i],
				});
			}

			return res.status(201).json({ msg: "Receita medica criada com sucesso!" });
		} catch (error) {
			console.log(error);
			return res.status(error.statusCode || 500).json({ msg: error.message || "Erro interno no servidor" });
		}
	}

	async consutarReceita(req, res) {
		try {
			return res.status(200).json(await this.#receitaRepository.consultar());
		} catch (error) {
			console.log(error);
			return res.status(500).json({ msg: "Erro interno" });
		}
	}

	async consutarReceitaPorId(req, res) {
		try {
			const receita = await this.#receitaRepository.listarReceitaPorId(req.params.id);
			if (!receita.length) return res.status(404).json({ msg: "Receita não encontrada" });
			return res.status(200).json(receita);
		} catch (error) {
			console.log(error);
			return res.status(500).json({ msg: "Erro interno" });
		}
	}
}
