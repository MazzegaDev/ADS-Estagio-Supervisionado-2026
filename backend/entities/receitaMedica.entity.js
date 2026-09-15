import Base from "./base.entity.js";

export default class ReceitaMedica extends Base {
	#reme_id;
	#reme_data;
	#ate_id;
	#pac_id;
	constructor(reme_id, reme_data, ate_id, pac_id) {
		super();
		this.#reme_id = reme_id;
		this.#reme_data = reme_data;
		this.#ate_id = ate_id;
		this.#pac_id = pac_id;
	}

	get reme_id() {
		return this.#reme_id;
	}

	set reme_id(reme_id) {
		this.#reme_id = reme_id;
	}

	get reme_data() {
		return this.#reme_data;
	}

	set reme_data(reme_data) {
		this.#reme_data = reme_data;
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
