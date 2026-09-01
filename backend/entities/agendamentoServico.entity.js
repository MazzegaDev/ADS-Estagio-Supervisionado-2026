import Base from "./base.entity.js";

export default class AgendamentoServicoEntity extends Base {
	#age_id;
	#serv_id;

	constructor(age_id, serv_id) {
		super();
		this.#age_id = age_id;
		this.#serv_id = serv_id;
	}

	get age_id() {
		return this.#age_id;
	}
	set age_id(age_id) {
		this.#age_id = age_id;
	}

	get serv_id() {
		return this.#serv_id;
	}
	set serv_id(serv_id) {
		this.#serv_id = serv_id;
	}
}
