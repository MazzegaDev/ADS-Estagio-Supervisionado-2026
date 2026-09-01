import Base from "./base.entity.js";

export default class ReceitaFinanceira extends Base {
	#rece_id;
	#rece_valor;
	#rece_pagamento;
	#ate_id;

	constructor(rece_id, rece_valor, rece_pagamento, ate_id) {
		super();
		this.#rece_id = rece_id;
		this.#rece_valor = rece_valor;
		this.#rece_pagamento = rece_pagamento;
		this.#ate_id = ate_id;
	}

	get rece_id() {
		return this.#rece_id;
	}

	set rece_id(rece_id) {
		this.#rece_id = rece_id;
	}

	get rece_valor() {
		return this.#rece_valor;
	}

	set rece_valor(rece_valor) {
		this.#rece_valor = rece_valor;
	}

	get rece_pagamento() {
		return this.#rece_pagamento;
	}

	set rece_pagamento(rece_pagamento) {
		this.#rece_pagamento = rece_pagamento;
	}

	get ate_id() {
		return this.#ate_id;
	}

	set ate_id(ate_id) {
		this.#ate_id = ate_id;
	}
}
