import Base from "./base.entity";

export default class AgendamentoServicoEnt extends Base {
	#agenServ_AgenId;
	#agenServ_ServId;
	#agenServ_precoCobrado;

	constructor(agenServ_AgenId, agenServ_ServId, agenServ_precoCobrado) {
		super();
		this.#agenServ_AgenId = agenServ_AgenId;
		this.#agenServ_ServId = agenServ_ServId;
		this.#agenServ_precoCobrado = agenServ_precoCobrado;
	}

	get agenServ_AgenId() {
		return this.#agenServ_AgenId;
	}

	set agenServ_AgenId(agenServ_AgenId) {
		this.#agenServ_AgenId = agenServ_AgenId;
	}

	get agenServ_ServId() {
		return this.#agenServ_ServId;
	}

	set agenServ_ServId(agenServ_ServId) {
		this.#agenServ_ServId = agenServ_ServId;
	}

	get agenServ_precoCobrado() {
		return this.#agenServ_precoCobrado;
	}

	set agenServ_precoCobrado(agenServ_precoCobrado) {
		this.#agenServ_precoCobrado = agenServ_precoCobrado;
	}
}
