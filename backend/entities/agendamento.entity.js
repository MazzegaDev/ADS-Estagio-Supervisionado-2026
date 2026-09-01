import Base from "./base.entity.js";

export default class AgendamentoEntity extends Base {
	#age_id;
	#age_observacao;

	#pro_id;
	#tra_id;

	constructor(age_id, age_observacao, pro_id, tra_id) {
		super();
		this.#age_id = age_id;
		this.#age_observacao = age_observacao;
		this.#pro_id = pro_id;
		this.#tra_id = tra_id;
	}

	get age_id() {
		return this.#age_id;
	}

	set age_id(age_id) {
		this.#age_id = age_id;
	}

	get age_observacao() {
		return this.#age_observacao;
	}

	set age_observacao(age_observacao) {
		this.#age_observacao = age_observacao;
	}

	get pro_id() {
		return this.#pro_id;
	}

	set pro_id(pro_id) {
		this.#pro_id = pro_id;
	}

	get tra_id() {
		return this.#tra_id;
	}

	set tra_id(tra_id) {
		this.#tra_id = tra_id;
	}
}
