import ReceitaMedicaRepository from "../repositories/ReceitaMedica.repository.js";
import MedicamentoRepository from "../repositories/medicamento.repository.js";

import DataBase from "../database/db.js";

export default class ReceitaMedicaController {
	#receitaRepository;
	#medRepository;
	constructor() {
		this.#medRepository = new MedicamentoRepository();
		this.#receitaRepository = new ReceitaMedicaRepository();
	}

	async criarReceitaMedica(req, res) {
		let banco = new DataBase();
		try {
			//Os primeiros dois dados são da receita medica, os outros sao do itensReceita
			const { reme_observacoes, ate_id, itreme_quantidade, itreme_dosagem, med_id } = req.body;

			//Validar receita medica
			if (!reme_observacoes?.trim()) {
				return res.status(400).json({ msg: "Deve ser informado uma observação a receita." });
			}

			//Validar id do atendimento futuramente

			//Validando itens receita
			if (itreme_quantidade <= 0) {
				return res.status(400).json({ msg: "A quantidade deve ser maior que 0." });
			}

			if (!itreme_dosagem) {
				return res.status(400).json({ msg: "Informe a dosagem" });
			}

			if (!Array.isArray(med_id) || med_id.length === 0) {
				return res.status(400).json({
					msg: "Informe pelo menos um medicamento.",
				});
			}

			let medicamentosValidos = [];
			for (const med of med_id) {
				const medicamentoEncontrado = await this.#medRepository.obter(med);
				if (!medicamentoEncontrado) {
					return res.status(404).json({ msg: "Medicamento não encontrado" });
				}

				medicamentosValidos.push(med);
			}

			//Abre a transação depois de verificar se todos os dados estão validos
			await banco.AbreTransacao();

			//Criando receita
			const dataReceita = {
				reme_observacoes,
				ate_id,
			};
			//Persistindo e recuperando o id
			const idReceita = await this.#receitaRepository.criarReceitaMedica(dataReceita);

			if (!idReceita) {
				return res.status(500).json({ msg: "Ocorreu um erro ao criar a receita medica." });
			}

			//Percorre ao array de medicamentos
			for (let i = 0; i < medicamentosValidos.length; i++) {
				//Cria um "DTO" que a acada iteração o med_id muda par o medicamento certo
				const dataItensReceita = {
					itreme_quantidade,
					itreme_dosagem,
					reme_id: idReceita,
					med_id: medicamentosValidos[i],
				};

				//Cadastra todos os medicamentos, cada um em sua iteração
				let itensReceitaMedica =
					await this.#receitaRepository.criarItensDaReceita(dataItensReceita);

				if (!itensReceitaMedica) {
					return res
						.status(500)
						.json({ msg: "Não foi possive criar os itens da receita medica" });
				}
			}

			//Conclui a transação e persiste no banco
			await banco.Commit();

			return res.status(201).json({ msg: "Receita medica criada com sucesso!" });
		} catch (error) {
			await banco.Rollback();
			console.log(error);
			return res.status(500).json({ msg: "Erro interno no servidor" });
		}
	}

	async consutarReceita(req, res) {
		try {
			const receitas = await this.#receitaRepository.consultar();

			return res.status(200).json(receitas);
		} catch (error) {
			console.log(error);
			return req.status(500).json({ msg: "Erro interno" });
		}
	}

	async consutarReceitaPorId(req, res) {
		try {
			const { id } = req.params;

			const receita = await this.#receitaRepository.listarReceitaPorId(id);

			if (!receita) {
            return res.status(404).json({msg: "Receita não encontrada"});
			}

         return res.status(200).json(receita);
		} catch (error) {
			console.log(error);
			return req.status(500).json({ msg: "Erro interno" });
		}
	}
}
