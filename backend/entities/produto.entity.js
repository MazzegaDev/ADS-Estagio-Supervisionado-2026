import Base from "./base.entity";

export default class ProdutoEnt extends Base {
	#prod_id;
	#prod_descricao;

	constructor(prod_id, prod_descricao) {
		super();
		this.#prod_id = prod_id;
		this.#prod_descricao = prod_descricao;
	}

	get prod_id() {
		return this.#prod_id;
	}
	set prod_id(prod_id) {
		this.#prod_id = prod_id;
	}

	get prod_descricao() {
		return this.#prod_descricao;
	}
	set prod_descricao(prod_descricao) {
		this.#prod_descricao = prod_descricao;
	}
}
