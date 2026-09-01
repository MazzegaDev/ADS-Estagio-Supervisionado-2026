import Base from "./base.entity.js";

export default class AvaliacaoEntity extends Base {
	#ava_id;
	#ava_dataAvaliacao;
	#ava_queixa;
	#ava_resultado;

	#age_id;

	constructor(ava_id, ava_dataAvaliacao, ava_queixa, ava_resultado, age_id) {
		super();
		this.#ava_id = ava_id;
		this.#ava_dataAvaliacao = ava_dataAvaliacao;
		this.#ava_queixa = ava_queixa;
		this.#ava_resultado = ava_resultado;
		this.#age_id = age_id;
	}

	get ava_id() {
		return this.#ava_id;
	}

	set ava_id(ava_id) {
		this.#ava_id = ava_id;
	}

	get ava_dataAvaliacao() {
		return this.#ava_dataAvaliacao;
	}

	set ava_dataAvaliacao(ava_dataAvaliacao) {
		this.#ava_dataAvaliacao = ava_dataAvaliacao;
	}

	get ava_queixa() {
		return this.#ava_queixa;
	}

	set ava_queixa(ava_queixa) {
		this.#ava_queixa = ava_queixa;
	}

	get ava_resultado() {
		return this.#ava_resultado;
	}

	set ava_resultado(ava_resultado) {
		this.#ava_resultado = ava_resultado;
	}

	get age_id() {
		return this.#age_id;
	}

	set age_id(age_id) {
		this.#age_id = age_id;
	}
}
