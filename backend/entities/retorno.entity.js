import Base from "./base.entity";

export default class RetornoEnt extends Base {
	#ret_id;
	#ret_diaRetorno;
	#ret_horaRetorno;

	#ate_id; //Atendimento que esse retorno é vinculado
	#pac_id; //Paciente que foi nesse retorno

	constructor(ret_id, ret_diaRetorno, ret_horaRetorno, ate_id, pac_id) {
		super();
		this.#ret_id = ret_id;
		this.#ret_diaRetorno = ret_diaRetorno;
		this.#ret_horaRetorno = ret_horaRetorno;
		this.#ate_id = ate_id;
		this.#pac_id = pac_id;
	}

	get ret_id() {
		return this.#ret_id;
	}
	set ret_id(ret_id) {
		this.#ret_id = ret_id;
	}

	get ret_diaRetorno() {
		return this.#ret_diaRetorno;
	}
	set ret_diaRetorno(ret_diaRetorno) {
		this.#ret_diaRetorno = ret_diaRetorno;
	}

	get ret_horaRetorno() {
		return this.#ret_horaRetorno;
	}
	set ret_horaRetorno(ret_horaRetorno) {
		this.#ret_horaRetorno = ret_horaRetorno;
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
