import Base from "./base.entity.js";

export default class LogEntity extends Base {
	#log_id;
	#log_acao;
	#log_modulo;
	#log_registro;
	#log_descricao;
	#usu_id;

	constructor(log_id, log_acao, log_modulo, log_registro, log_descricao, usu_id) {
		super();
		this.#log_id = log_id;
		this.#log_acao = log_acao;
		this.#log_modulo = log_modulo;
		this.#log_registro = log_registro;
		this.#log_descricao = log_descricao;
		this.#log_id = usu_id;
	}

	get log_id() {
		return this.#log_id;
	}

	set log_id(log_id) {
		this.#log_id = log_id;
	}

	get log_acao() {
		return this.#log_acao;
	}

	set log_acao(log_acao) {
		this.#log_acao = log_acao;
	}

	get log_modulo() {
		return this.#log_modulo;
	}

	set log_modulo(log_modulo) {
		this.#log_modulo = log_modulo;
	}

	get log_registro() {
		return this.#log_registro;
	}

	set log_registro(log_registro) {
		this.#log_registro = log_registro;
	}

	get log_descricao() {
		return this.#log_descricao;
	}

	set log_descricao(log_descricao) {
		this.#log_descricao = log_descricao;
	}

	get usu_id() {
		return this.#usu_id;
	}

	set usu_id(usu_id) {
		this.#usu_id = usu_id;
	}
}
