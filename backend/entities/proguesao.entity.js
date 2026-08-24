import Base from "./base.entity";

export default class ProguesaoEnt extends Base {
	#prog_id;
	#prog_feedback;
	#prog_observacaoAdicional;

	#ate_id;
	#pac_id;

	constructor(prog_id, prog_feedback, prog_observacaoAdicional, ate_id, pac_id) {
		super();
		this.#prog_id = prog_id;
		this.#prog_feedback = prog_feedback;
		this.#prog_observacaoAdicional = prog_observacaoAdicional;
		this.#ate_id = ate_id;
		this.#pac_id = pac_id;
	}

	get prog_id() {
		return this.#prog_id;
	}
	set prog_id(prog_id) {
		this.#prog_id = prog_id;
	}

	get prog_feedback() {
		return this.#prog_feedback;
	}
	set prog_feedback(prog_feedback) {
		this.#prog_feedback = prog_feedback;
	}

	get prog_observacaoAdicional() {
		return this.#prog_observacaoAdicional;
	}
	set prog_observacaoAdicional(prog_observacaoAdicional) {
		this.#prog_observacaoAdicional = prog_observacaoAdicional;
	}

	get ate_id() {
		return this.#ate_id;
	}
	set ate_id(ate_id) {
		this.#ate_id = ate_id;
	}

	get pac_id() {
		return this.#pac_id;
	}
	set pac_id(pac_id) {
		this.#pac_id = pac_id;
	}
}
