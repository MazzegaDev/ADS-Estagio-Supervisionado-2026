import Base from "./base.entity.js";

export default class ProgressaoEntity extends Base {
	#prog_id;
	#prog_descricao;
	#pac_id;
	#ate_id;

	constructor(prog_id, prog_descricao, pac_id, ate_id) {
		super();
		this.#prog_id = prog_id;
		this.#prog_descricao = prog_descricao;
		this.#pac_id = pac_id;
		this.#ate_id = ate_id;
	}

	get prog_id() {
		return this.#prog_id;
	}

	set prog_id(prog_id) {
		this.#prog_id = prog_id;
	}

	get prog_descricao() {
		return this.#prog_descricao;
	}

	set prog_descricao(prog_descricao) {
		this.#prog_descricao = prog_descricao;
	}

	get pac_id() {
		return this.#pac_id;
	}

	set pac_id(pac_id) {
		this.#pac_id = pac_id;
	}

	get ate_id() {
		return this.#ate_id;
	}

	set ate_id(ate_id) {
		this.#ate_id = ate_id;
	}
}
