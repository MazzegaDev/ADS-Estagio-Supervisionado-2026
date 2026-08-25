import Base from "./base.entity";

export default class RetornoEnt extends Base {
	#ret_id;
	#ret_dataRetorno;
	#ret_observacoes;

	#ate_id; //Atendimento que esse retorno é vinculado
	#pac_id; //Paciente que foi nesse retorno

	constructor(ret_id, ret_dataRetorno, ret_observacoes, ate_id, pac_id) {
		super();
		this.#ret_id = ret_id;
		this.#ret_dataRetorno = ret_dataRetorno;
		this.#ret_observacoes = ret_observacoes;
		this.#ate_id = ate_id;
		this.#pac_id = pac_id;
	}

	get ret_id() {
		return this.#ret_id;
	}
	set ret_id(ret_id) {
		this.#ret_id = ret_id;
	}

	get ret_dataRetorno() {
		return this.#ret_dataRetorno;
	}
	set ret_dataRetorno(ret_dataRetorno) {
		this.#ret_dataRetorno = ret_dataRetorno;
	}

	get ret_observacoes() {
		return this.#ret_observacoes;
	}
	set ret_observacoes(ret_observacoes) {
		this.#ret_observacoes = ret_observacoes;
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
