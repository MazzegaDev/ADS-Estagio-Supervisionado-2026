import Base from "./base.entity";

export default class FormaPagamentoEnt extends Base {
	#forpag_id;
	#forpag_descricao;

	constructor(forpag_id, forpag_descricao) {
		super();
		this.#forpag_id = forpag_id;
		this.#forpag_descricao = forpag_descricao;
	}

	get forpag_id() {
		return this.#forpag_id;
	}
	set forpag_id(forpag_id) {
		this.#forpag_id = forpag_id;
	}

	get forpag_descricao() {
		return this.#forpag_descricao;
	}
	set forpag_descricao(forpag_descricao) {
		this.#forpag_descricao = forpag_descricao;
	}
}
