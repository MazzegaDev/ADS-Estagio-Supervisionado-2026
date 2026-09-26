import TratamentoRepository from "../repositories/tratamento.repository.js";
import PacienteRepository from "../repositories/paciente.repository.js";
import ServicoRepository from "../repositories/servico.repository.js";

import Log from "../utils/Log.js";

import TratamentoEntity from "../entities/tratamento.entity.js";
import Database from "../database/db.js";
import TratamentoServicoEntity from "../entities/tratamentoServico.entity.js";

export default class TratamentoController {
	#tRepository;
	#pRepository;
	#sRepository;
	#log;
	constructor() {
		this.#tRepository = new TratamentoRepository();
		this.#pRepository = new PacienteRepository();
		this.#sRepository = new ServicoRepository();

		this.#log = new Log();
	}

	async cadastrar(req, res) {
		let banco = new Database();
		try {
			const { tra_nome, tra_quantidadeSessoes, pac_id, serv_id } = req.body;

			if (!tra_nome?.trim()) {
				return res.status(400).json({ msg: "Informe um nome para o pacote do tratamento" });
			}

			if (tra_quantidadeSessoes <= 0) {
				return res
					.status(400)
					.json({ msg: "A quantidade de sessões do pacote deve ser pelo menos uma" });
			}

			const pacienteEncontrado = await this.#pRepository.obter(pac_id);
			if (!pacienteEncontrado) {
				return res.status(404).json({ msg: "Paciente não encontrado" });
			}

			if (!Array.isArray(serv_id) || serv_id.length === 0) {
				return res.status(400).json({
					msg: "Informe pelo menos um serviço ao tratamento.",
				});
			}

			let servicosValidados = [];

			let tra_valorTotal = 0;
			for (const servicoId of serv_id) {
				const servicoEncontrado = await this.#sRepository.consultarPorId(servicoId);
				if (!servicoEncontrado) {
					return res.status(404).json({ msg: `Serviço não encontrado: ${servicoId}` });
				}
				tra_valorTotal += servicoEncontrado.serv_valor;
				servicosValidados.push(servicoId);
			}

			await banco.AbreTransacao();
			// primeiro criar o tratamento
			let tratamentoEntity = new TratamentoEntity(
				0,
				tra_nome,
				tra_quantidadeSessoes,
				tra_valorTotal,
				pacienteEncontrado.pac_id,
			);

			const tratamentoId = await this.#tRepository.cadastrarTratamento(tratamentoEntity);
			if (!tratamentoId) {
				throw new Error("Não foi possivel cadastrar o tratamento");
			}
			// vincular tratamenmto ao tratamento_servico, entidade que relaciona muitos servicos a muitos tratamentos
			for (const servicos of servicosValidados) {
				const servicoEncontrado = await this.#sRepository.consultarPorId(servicos);

				const traServ_valorUnitario = servicoEncontrado.serv_valor;
				console.log(traServ_valorUnitario);

				const tratamentoServicoEntity = new TratamentoServicoEntity(
					0,
					tratamentoId,
					servicos,
					traServ_valorUnitario,
				);

				const tratamentoServico =
					await this.#tRepository.cadastrarTratamentoServico(tratamentoServicoEntity);
				if (!tratamentoServico) {
					throw new Error("Não foi possivel vincular os serviços ao tratamento");
				}
			}

			await banco.Commit();

			this.#log.gerarLog(
				req.usuarioLogado.usu_id,
				"CRIAR",
				"TRATAMENTO",
				tratamentoId,
				`Foi criado um novo tratamento para o paciente de nome e CPF: ${pacienteEncontrado.pac_nome}:${pacienteEncontrado.pac_cpf}`,
			);

			return res.status(201).json({ msg: "Tratamento cadastrado" });
		} catch (error) {
			await banco.Rollback();
			console.log(error);
			return res.status(500).json({ msg: "Erro interno no servidor" });
		}
	}

	//Exibe o dado bruto do tratamento, sem seus relacionamentos N-N(tratamento_servico)
	async consultarTratamentos(req, res) {
		try {
			const tratamento = await this.#tRepository.consultarTratamento();

			return res.status(200).json(tratamento);
		} catch (error) {
			console.log(error);
			return res.status(500).json({ msg: "Erro interno no servidor" });
		}
	}

	async consultarTratamentoCompletoPorId(req, res) {
		try {
			const { id } = req.params;

			const tratamento = await this.#tRepository.consultarTratamentoPorId(id);
			if (!tratamento) {
				return res.status(404).json({ msg: "Tratamento não encontrado" });
			}

			const itens = await this.#tRepository.consultarServicosDoTratamentoPorId(id);

			tratamento.tratamentoServico = itens;

			return res.status(200).json(tratamento);
		} catch (error) {
			console.log(error);
			return res.status(500).json({ msg: "Erro interno no servidor" });
		}
	}

	/*async atualizar(req, res) {
		let banco = new Database();
		try {
			const { traServ_id, tra_id, tra_nome, tra_quantidadeSessoes, pac_id, serv_id } = req.body;
			console.log("id req");
			console.log(tra_id);
			const tratamentoEncontrado = await this.#tRepository.consultarPorId(tra_id);
			if (!tratamentoEncontrado) {
				return res.status(404).json({ msg: "Tratamento não encontrado" });
			}

			if (!tra_nome?.trim()) {
				return res.status(400).json({ msg: "Informe um nome para o pacote do tratamento" });
			}

			if (tra_quantidadeSessoes <= 0) {
				return res
					.status(400)
					.json({ msg: "A quantidade de sessões do pacote deve ser pelo menos uma" });
			}

			const pacienteEncontrado = await this.#pRepository.obter(pac_id);
			if (!pacienteEncontrado) {
				return res.status(404).json({ msg: "Paciente não encontrado" });
			}

			if (!Array.isArray(serv_id) || serv_id.length === 0) {
				return res.status(400).json({
					msg: "Informe pelo menos um serviço ao tratamento.",
				});
			}

			let servicosValidados = [];

			let tra_valorTotal = 0;
			for (const servicoId of serv_id) {
				const servicoEncontrado = await this.#sRepository.consultarPorId(servicoId);
				if (!servicoEncontrado) {
					return res.status(404).json({ msg: `Serviço não encontrado: ${servicoId}` });
				}
				tra_valorTotal += servicoEncontrado.serv_valor;
				servicosValidados.push(servicoId);
			}

			await banco.AbreTransacao();
			// primeiro criar o tratamento

			//const tratamentoUnico = tratamentoEncontrado.find(x => x.tra_id == tra_id);

			let tratamentoEntity = new TratamentoEntity(
				tra_id,
				tra_nome,
				tra_quantidadeSessoes,
				tra_valorTotal,
				pacienteEncontrado.pac_id,
			);

			const tratamento = await this.#tRepository.atualizarTratamento(tratamentoEntity);
			if (!tratamento) {
				throw new Error("Não foi possivel atualizar os dados do tratamento");
			}
			// vincular tratamenmto ao tratamento_servico, entidade que relaciona muitos servicos a muitos tratamentos
			for (const servicos of servicosValidados) {
				const servicoEncontrado = await this.#sRepository.consultarPorId(servicos);

				const valorUni = servicoEncontrado.serv_valor;
				console.log(valorUni);
				const tratamentoServicoEntity = new TratamentoServicoEntity();
				for (const tratamentoServ of traServ_id) {
					tratamentoServicoEntity.traServ_id = tratamentoServ;
					tratamentoServicoEntity.tra_id = tra_id;
					tratamentoServicoEntity.serv_id = servicos;
					tratamentoServicoEntity.tra_valorUnitario = valorUni;
				}

				const tratamentoServico =
					await this.#tRepository.atualizarTratamentoServico(tratamentoServicoEntity);
				if (!tratamentoServico) {
					throw new Error("Não foi possivel alterar os serviços desse tratamento");
				}
			}

			await banco.Commit();
			return res.status(201).json({ msg: "Tratamento alterado" });
		} catch (error) {
			await banco.Rollback();
			console.log(error);
			return res.status(500).json({ msg: "Erro interno no servidor" });
		}
	}*/

	async deletar(req, res) {
		try {
			const { id } = req.params;

			const tratamentoEncontrado = await this.#tRepository.consultarPorId(id);
			if (!tratamentoEncontrado) {
				return res.status(404).json({ msg: "Tratamento não encontrado" });
			}

			await this.#tRepository.deletar(id);

			return res.status(200).json({ msg: "Tratamento deletado." });
		} catch (error) {
			console.log(error);
			return res.status(500).json({ msg: "Erro interno no servidor" });
		}
	}
}
