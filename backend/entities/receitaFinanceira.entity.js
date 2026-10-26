import Base from "./base.entity.js";

export default class ReceitaFinanceira extends Base {
	#rece_id;
	#rece_data;
	#rece_valor;
	#rece_pagamento;
	#ate_id;
	#paciente_nome;
	#procedimento_nome;

	constructor(rece_id, rece_data, rece_valor, rece_pagamento, ate_id, paciente_nome = "", procedimento_nome = "") {
		super();
		this.#rece_id = rece_id;
		this.#rece_data = rece_data;
		this.#rece_valor = rece_valor;
		this.#rece_pagamento = rece_pagamento;
		this.#ate_id = ate_id;
		this.#paciente_nome = paciente_nome;
		this.#procedimento_nome = procedimento_nome;
	}

	get rece_id() {
		return this.#rece_id;
	}

	set rece_id(rece_id) {
		this.#rece_id = rece_id;
	}

	get rece_data() {
		return this.#rece_data;
	}

	set rece_data(rece_data) {
		this.#rece_data = rece_data;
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

	get paciente_nome() {
		return this.#paciente_nome;
	}

	set paciente_nome(paciente_nome) {
		this.#paciente_nome = paciente_nome;
	}

	get procedimento_nome() {
		return this.#procedimento_nome;
	}

	set procedimento_nome(procedimento_nome) {
		this.#procedimento_nome = procedimento_nome;
	}

	static toMap(row) {
		return new ReceitaFinanceira(
			row["id"],
			row["data"],
			row["valor"],
			row["pagamento"],
			row["id_atendimento"],
			row["paciente_nome"] || "",
			row["procedimento_nome"] || ""
		);
	}

	validar() {
		return typeof this.#rece_data === "string" && this.#rece_data.length > 0
			&& Number.isFinite(Number(this.#rece_valor)) && Number(this.#rece_valor) > 0
			&& typeof this.#rece_pagamento === "string" && this.#rece_pagamento.length > 0
			&& Number.isInteger(Number(this.#ate_id)) && Number(this.#ate_id) > 0;
	}
}
