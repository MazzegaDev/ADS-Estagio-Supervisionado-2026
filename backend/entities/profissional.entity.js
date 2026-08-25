import Base from "./base.entity";

export default class ProfissionalEnt extends Base {
	#prof_id;
	#prof_nome;
	#prof_telefone;
	#usu_id;

	constructor(prof_id, prof_nome, prof_telefone, usu_id) {
		super();
		this.#prof_id = prof_id;
		this.#prof_nome = prof_nome;
		this.#prof_telefone = prof_telefone;
		this.#usu_id = usu_id;
	}

	get prof_id() {
		return this.#prof_id;
	}

	get prof_nome() {
		return this.#prof_nome;
	}

	get prof_telefone() {
		return this.#prof_telefone;
	}

	get usu_id() {
		return this.#usu_id;
	}

	set prof_id(prof_id) {
		this.#prof_id = prof_id;
	}

	set prof_nome(prof_nome) {
		this.#prof_nome = prof_nome;
	}

	set prof_telefone(prof_telefone) {
		this.#prof_telefone = prof_telefone;
	}

	set usu_id(usu_id) {
		this.#usu_id = usu_id;
	}
}
