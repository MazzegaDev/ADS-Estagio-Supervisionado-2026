import Base from "./base.entity.js";

export default class ItensReceitaMedicaEntity extends Base {
	#itreme_id;
	#itreme_quantidade;
	#itreme_dosagem;
	#reme_id;
	#med_id;

	constructor(itreme_id, itreme_quantidade, itreme_dosagem, reme_id, med_id) {
		super();
		this.#itreme_id = itreme_id;
		this.#itreme_quantidade = itreme_quantidade;
		this.#itreme_dosagem = itreme_dosagem;
		this.#reme_id = reme_id;
		this.#med_id = med_id;
	}

	get itreme_id() {
		return this.#itreme_id;
	}

	set itreme_id(itreme_id) {
		this.#itreme_id = itreme_id;
	}

	get itreme_quantidade() {
		return this.#itreme_quantidade;
	}

	set itreme_quantidade(itreme_quantidade) {
		this.#itreme_quantidade = itreme_quantidade;
	}

	get itreme_dosagem() {
		return this.#itreme_dosagem;
	}

	set itreme_dosagem(itreme_dosagem) {
		this.#itreme_dosagem = itreme_dosagem;
	}

	get reme_id() {
		return this.#reme_id;
	}

	set reme_id(reme_id) {
		this.#reme_id = reme_id;
	}

	get med_id() {
		return this.#med_id;
	}

	set med_id(med_id) {
		this.#med_id = med_id;
	}
}
