import Base from "./base.entity";

export default class AvaliacaoEnt extends Base {
	#ava_id;
	#ava_desc;
	#ava_observacao;
	#ava_dataAvalicao;

	constructor(ava_id, ava_desc, ava_observacao, ava_dataAvaliacao) {
		super();
		this.#ava_id = ava_id;
		this.#ava_desc = ava_desc;
		this.#ava_observacao = ava_observacao;
		this.#ava_dataAvalicao = ava_dataAvaliacao;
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
}
