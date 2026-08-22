import Base from "./base.entity";

export default class AvaliacaoEnt extends Base {
	#ava_id;
	#ava_desc;
	#ava_observacao;
	#ava_dataAvalicao;

	#agen_id; //Agendamento
	#pac_id; //Paciente

	constructor(ava_id, ava_desc, ava_observacao, ava_dataAvaliacao, agen_id, pac_id) {
		super();
		this.#ava_id = ava_id;
		this.#ava_desc = ava_desc;
		this.#ava_observacao = ava_observacao;
		this.#ava_dataAvalicao = ava_dataAvaliacao;
		this.#agen_id = agen_id;
		this.#pac_id = pac_id;
	}

	get ava_id() {
		return this.#ava_id;
	}

	get ava_desc() {
		return this.#ava_desc;
	}

	get ava_observacao() {
		return this.#ava_observacao;
	}

	get ava_dataAvaliacao() {
		return this.#ava_dataAvalicao;
	}

	get pac_id() {
		return this.#pac_id;
	}

	get agen_id() {
		return this.#agen_id;
	}

	set ava_id(ava_id) {
		this.#ava_id = ava_id;
	}

	set ava_desc(ava_desc) {
		this.#ava_desc = ava_desc;
	}

	set ava_observacao(ava_observacao) {
		this.#ava_observacao = ava_observacao;
	}

	set ava_dataAvaliacao(ava_dataAvaliacao) {
		this.#ava_dataAvalicao = ava_dataAvaliacao;
	}

	set agen_id(agen_id) {
		this.#agen_id = agen_id;
	}

	set pac_id(pac_id) {
		this.#pac_id = pac_id;
	}
}
