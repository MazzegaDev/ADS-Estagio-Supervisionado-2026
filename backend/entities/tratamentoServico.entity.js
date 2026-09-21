import Base from "./base.entity.js";

export default class TratamentoServicoEntity extends Base {
	#tra_id;
	#serv_id;

	constructor(tra_id, serv_id) {
		super();
		this.#tra_id = tra_id;
		this.#serv_id = serv_id;
	}

	get tra_id() {
		return this.#tra_id;
	}

	set tra_id(tra_id) {
		this.#tra_id = tra_id;
	}

	get serv_id() {
		return this.#serv_id;
	}

	set serv_id(serv_id) {
		this.#serv_id = serv_id;
	}
}
