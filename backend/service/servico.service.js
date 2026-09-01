import ServicoRepository from "../repositories/servico.repository";
import ServicoEntity from "../entities/servico.entity";

const timeRegex = /^\d{2}:[0-5]\d$/;
/*
   Valia se a duracao do servico se parece com isso
   02:00 → 2 horas
   00:30 → 30 minutos
   02:30 → 2 horas e 30 minutos
*/

export default class ServicoService {
	#serv_repo;
	constructor() {
		this.#serv_repo = new ServicoRepository();
	}

	async cadastrar(servicoData) {
		let { serv_nome, serv_duracao, serv_valor } = servicoData;

		if (!serv_nome?.trim()) {
			throw new Error("Informe um nome para o serviço");
		}
		if (!timeRegex.test(serv_duracao)) {
			throw new Error("Informe uma duração media para o serviço");
		}
		if (serv_valor <= 0) {
			throw new Error("O valor do serviço deve ser maior que R$0");
		}

		//Estruturação dos dados em ServicoEntity
		const servicoEntity = new ServicoEntity(0, serv_nome, serv_duracao, serv_valor);

		//Persistindo no banco
		const servico = await this.#serv_repo.cadastrar(servicoEntity);

		//Verificando
		if (!servico) {
			throw new Error("Não foi possivel cadastrar o serviço");
		}

		return;
	}

	async consultar() {
		const servicos = await this.#serv_repo.consultar();

		if (!servicos?.length) {
			throw new Error("Nenhum serviço foi encontrado");
		}

		return servicos;
	}

	async consultarPorId(id) {
		const servico = await this.#serv_repo.consultarPorId(id);

		if (!servico) {
			throw new Error("Serviço não encontrado");
		}

		return servico;
	}

	async atualizar(servicoData) {
		const { serv_nome, serv_duracao, serv_valor, serv_id } = servicoData;

		await this.consultarPorId(serv_id);

		const timeRegex = /^\d{2}:[0-5]\d$/;

		if (!serv_nome?.trim()) {
			throw new Error("Informe um nome para o serviço");
		}
		if (!timeRegex.test(serv_duracao)) {
			throw new Error("Informe uma duração media para o serviço");
		}
		if (serv_valor <= 0) {
			throw new Error("O valor do serviço deve ser maior que R$0");
		}

		const servicoEntity = new ServicoEntity(serv_id, serv_nome, serv_duracao, serv_valor);

		const servico = await this.#serv_repo.atualizar(servicoEntity);

		if (!servico) {
			throw new Error("Não foi possivel atualizar o serviço");
		}

		return;
	}

	async deletar(id) {
		await this.consultarPorId(id);

		await this.#serv_repo.deletar(id);
	}
}
