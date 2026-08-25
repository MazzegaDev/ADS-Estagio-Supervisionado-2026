import Base from "./base.entity"

export default class RecebimentoEnt extends Base {
	#rec_id;
	#rec_valorCobrado;
	#rec_statusPagamento; //Pendente, Pago

	#ate_id;
	#forpag_id;

	constructor(rec_id, rec_valorCobrado, rec_statusPagamento, ate_id, forpag_id) {
		super();
		this.#rec_id = rec_id;
		this.#rec_valorCobrado = rec_valorCobrado;
		this.#rec_statusPagamento = rec_statusPagamento;
		this.#ate_id = ate_id;
		this.#forpag_id = forpag_id;
	}

	get rec_id() {
		return this.#rec_id;
	}

	set rec_id(rec_id) {
		this.#rec_id = rec_id;
	}

	get rec_valorCobrado() {
		return this.#rec_valorCobrado;
	}

	set rec_valorCobrado(rec_valorCobrado) {
		this.#rec_valorCobrado = rec_valorCobrado;
	}

	get rec_statusPagamento() {
		return this.#rec_statusPagamento;
	}

	set rec_statusPagamento(rec_statusPagamento) {
		this.#rec_statusPagamento = rec_statusPagamento;
	}

	get ate_id() {
		return this.#ate_id;
	}

	set ate_id(ate_id) {
		this.#ate_id = ate_id;
	}

	get forpag_id() {
		return this.#forpag_id;
	}

	set forpag_id(forpag_id) {
		this.#forpag_id = forpag_id;
	}
}