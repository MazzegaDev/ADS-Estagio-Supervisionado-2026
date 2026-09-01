import ServicoRepository from "../repositories/servico.repository";
import ServicoEntity from "../entities/servico.entity";
import AppError from "../exceptions/appError.middleware";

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
			throw new AppError("Informe um nome para o serviço", 400);
		}
		if (!timeRegex.test(serv_duracao)) {
			throw new AppError("Informe uma duração media para o serviço", 400);
		}
		if (serv_valor <= 0) {
			throw new AppError("O valor do serviço deve ser maior que R$0", 400);
		}

		//Estruturação dos dados em ServicoEntity
		const servicoEntity = new ServicoEntity(0, serv_nome, serv_duracao, serv_valor);

		//Persistindo no banco
		const servico = await this.#serv_repo.cadastrar(servicoEntity);

		//Verificando
		if (!servico) {
			throw new AppError("Não foi possivel cadastrar o serviço", 500);
		}

		return servico;
	}

	async consultar() {
		const servicos = await this.#serv_repo.consultar();

		if (!servicos?.length) {
			throw new AppError("Nenhum serviço foi encontrado", 404);
		}

		return servicos;
	}

	async consultarPorId(id) {
		const servico = await this.#serv_repo.consultarPorId(id);

		if (!servico) {
			throw new AppError("Serviço não encontrado", 404);
		}

		return servico;
	}

	async atualizar(servicoData) {
		const { serv_nome, serv_duracao, serv_valor, serv_id } = servicoData;

		await this.consultarPorId(serv_id);


		if (!serv_nome?.trim()) {
			throw new AppError("Informe um nome para o serviço", 400);
		}
		if (!timeRegex.test(serv_duracao)) {
			throw new AppError("Informe uma duração media para o serviço", 400);
		}
		if (serv_valor <= 0) {
			throw new AppError("O valor do serviço deve ser maior que R$0", 400);
		}

		const servicoEntity = new ServicoEntity(serv_id, serv_nome, serv_duracao, serv_valor);

		const servico = await this.#serv_repo.atualizar(servicoEntity);

		if (!servico) {
			throw new AppError("Não foi possivel atualizar o serviço", 500);
		}

		return servico;
	}

	async deletar(id) {
		await this.consultarPorId(id);

		await this.#serv_repo.deletar(id);
	}
}
