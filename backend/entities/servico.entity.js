import Base from "./base.entity";

export default class ServicoEnt extends Base {
	#serv_id;
	#serv_nome;
	#serv_preco;

	constructor(serv_id, serv_nome, serv_preco) {
		super();
		this.#serv_id = serv_id;
		this.#serv_nome = serv_nome;
		this.#serv_preco = serv_preco;
	}

	get serv_id() {
		return this.#serv_id;
	}

	get serv_nome() {
		return this.#serv_nome;
	}

	get serv_preco() {
		return this.#serv_preco;
	}

	set serv_id(serv_id) {
		this.#serv_id = serv_id;
	}

	set serv_nome(serv_nome) {
		this.#serv_nome = serv_nome;
	}

	set serv_preco(serv_preco) {
		this.#serv_preco = serv_preco;
	}
}
