import Base from "./base.entity.js";

export default class TratamentoEntity extends Base {
	#tra_id;
	#tra_nome;
	#tra_quantidadeSessoes;
	#tra_valorTotal;
	#pac_id;

	constructor(
		tra_id,
		tra_nome,
		tra_quantidadeSessoes,
		tra_valorTotal,
		pac_id,
	) {
		super();
		this.#tra_id = tra_id;
		this.#tra_nome = tra_nome;
		this.#tra_valorTotal = tra_valorTotal;
		this.#tra_quantidadeSessoes = tra_quantidadeSessoes;
		this.#pac_id = pac_id;
	}

	get tra_id() {
		return this.#tra_id;
	}

	set tra_id(tra_id) {
		this.#tra_id = tra_id;
	}

	get tra_nome() {
		return this.#tra_nome;
	}

	set tra_nome(tra_nome) {
		this.#tra_nome = tra_nome;
	}

	get tra_quantidadeSessoes() {
		return this.#tra_quantidadeSessoes;
	}

	set tra_quantidadeSessoes(tra_quantidadeSessoes) {
		this.#tra_quantidadeSessoes = tra_quantidadeSessoes;
	}

	get tra_valorTotal() {
		return this.#tra_valorTotal;
	}

	set tra_valorTotal(tra_valorTotal) {
		this.#tra_valorTotal = tra_valorTotal;
	}

	get pac_id() {
		return this.#pac_id;
	}

	set pac_id(pac_id) {
		this.#pac_id = pac_id;
	}

}
