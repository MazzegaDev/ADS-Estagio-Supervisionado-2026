import Base from "./base.entity.js";

export default class ServicoEntity extends Base {
	#serv_id;
	#serv_nome;
	#serv_duracao;
	#serv_valor;

	constructor(serv_id, serv_nome, serv_duracao, serv_valor) {
		super();
		this.#serv_id = serv_id;
		this.#serv_nome = serv_nome;
		this.#serv_duracao = serv_duracao;
		this.#serv_valor = serv_valor;
	}

	get serv_id() {
		return this.#serv_id;
	}
	set serv_id(serv_id) {
		this.#serv_id = serv_id;
	}

	get serv_nome() {
		return this.#serv_nome;
	}
	set serv_nome(serv_nome) {
		this.#serv_nome = serv_nome;
	}

	get serv_duracao() {
		return this.#serv_duracao;
	}
	set serv_duracao(serv_duracao) {
		this.#serv_duracao = serv_duracao;
	}

	get serv_valor() {
		return this.#serv_valor;
	}
	set serv_valor(serv_valor) {
		this.#serv_valor = serv_valor;
	}
}
