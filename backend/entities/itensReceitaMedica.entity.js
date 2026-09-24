import Base from "./base.entity.js";

export default class ItensReceitaMedicaEntity extends Base {
	#itreme_id;
	#itreme_dosagem;
	#itreme_observacao;
	#itreme_tempoConsumo;
	#reme_id;
	#med_id;

	constructor(itreme_id, itreme_dosagem, itreme_observacao, itreme_tempoConsumo, reme_id, med_id) {
		super();
		this.#itreme_id = itreme_id;
		this.#itreme_dosagem = itreme_dosagem;
		this.#itreme_observacao = itreme_observacao;
		this.#itreme_tempoConsumo = itreme_tempoConsumo;
		this.#reme_id = reme_id;
		this.#med_id = med_id;
	}

	get itreme_id() {
		return this.#itreme_id;
	}

	set itreme_id(itreme_id) {
		this.#itreme_id = itreme_id;
	}

	get itreme_dosagem() {
		return this.#itreme_dosagem;
	}

	set itreme_dosagem(itreme_dosagem) {
		this.#itreme_dosagem = itreme_dosagem;
	}

	get itreme_observacao() {
		return this.#itreme_observacao;
	}

	set itreme_observacao(itreme_observacao) {
		this.#itreme_observacao = itreme_observacao;
	}

	get itreme_tempoConsumo() {
		return this.#itreme_tempoConsumo;
	}

	set itreme_tempoConsumo(itreme_tempoConsumo) {
		this.#itreme_tempoConsumo = itreme_tempoConsumo;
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
