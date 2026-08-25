import Base from "./base.entity";

export default class AvaliacaoEnt extends Base {
	#ava_id;
	#ava_dataAvalicao;
	#ava_objetivos;
	#ava_observacao;

	#agen_id; //Agendamento

	constructor(ava_id, ava_objetivos, ava_observacao, ava_dataAvaliacao, agen_id) {
		super();
		this.#ava_id = ava_id;
		this.#ava_objetivos = ava_objetivos;
		this.#ava_observacao = ava_observacao;
		this.#ava_dataAvalicao = ava_dataAvaliacao;
		this.#agen_id = agen_id;
	}

	get ava_id() {
		return this.#ava_id;
	}

	get ava_objetivos() {
		return this.#ava_objetivos;
	}

	get ava_observacao() {
		return this.#ava_observacao;
	}

	get ava_dataAvaliacao() {
		return this.#ava_dataAvalicao;
	}

	get agen_id() {
		return this.#agen_id;
	}

	set ava_id(ava_id) {
		this.#ava_id = ava_id;
	}

	set ava_objetivos(ava_objetivos) {
		this.#ava_objetivos = ava_objetivos;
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
}
