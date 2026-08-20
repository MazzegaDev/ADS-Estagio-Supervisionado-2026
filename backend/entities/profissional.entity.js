import Base from "./base.entity";

export default class ProfissionalEnt extends Base {
	#prof_id;
	#prof_nome;
	#prof_dataCadastro;
	#prof_status;
	#pac_id;

	constructor(prof_id, prof_nome, prof_dataCadastro, prof_status, pac_id) {
		super();
		this.#prof_id = prof_id;
		this.#prof_nome = prof_nome;
		this.#prof_dataCadastro = prof_dataCadastro;
		this.#prof_status = prof_status;
		this.#pac_id = pac_id;
	}

	get prof_id() {
		return this.#prof_id;
	}

	get prof_nome() {
		return this.#prof_nome;
	}

	get prof_dataCadastro() {
		return this.#prof_dataCadastro;
	}

	get prof_status() {
		return this.#prof_status;
	}

	get pac_id() {
		return this.#pac_id;
	}

	set prof_id(prof_id) {
		this.#prof_id = prof_id;
	}

	set prof_nome(prof_nome) {
		this.#prof_nome = prof_nome;
	}

	set prof_dataCadastro(prof_dataCadastro) {
		this.#prof_dataCadastro = prof_dataCadastro;
	}

	set prof_status(prof_status) {
		this.#prof_status = prof_status;
	}

	set pac_id(pac_id) {
		this.#pac_id = pac_id;
	}
}
