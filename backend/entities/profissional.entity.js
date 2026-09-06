import Base from "./base.entity.js";

export default class ProfissionalEntity extends Base {
	#pro_id;
	#pro_nome;
	#pro_cpf;
	#pro_telefone;
	#pro_especialidade;

	#usu_id; // Usuario desse profissional

	constructor(pro_id, pro_nome, pro_cpf, pro_telefone, pro_especialidade, usu_id) {
		super();
		this.#pro_id = pro_id;
		this.#pro_nome = pro_nome;
		this.#pro_cpf = pro_cpf;
		this.#pro_telefone = pro_telefone;
		this.#pro_especialidade = pro_especialidade;
		this.#usu_id = usu_id;
	}

	get pro_id() {
		return this.#pro_id;
	}
	set pro_id(pro_id) {
		this.#pro_id = pro_id;
	}

	get pro_nome() {
		return this.#pro_nome;
	}
	set pro_nome(pro_nome) {
		this.#pro_nome = pro_nome;
	}

	get pro_cpf() {
		return this.#pro_cpf;
	}
	set pro_cpf(pro_cpf) {
		this.#pro_cpf = pro_cpf;
	}

	get pro_telefone() {
		return this.#pro_telefone;
	}
	set pro_telefone(pro_telefone) {
		this.#pro_telefone = pro_telefone;
	}

	get pro_especialidade() {
		return this.#pro_especialidade;
	}
	set pro_especialidade(pro_especialidade) {
		this.#pro_especialidade = pro_especialidade;
	}

	get usu_id() {
		return this.#usu_id;
	}
	set usu_id(usu_id) {
		this.#usu_id = usu_id;
	}
	static toMap(row) {
		return new ProfissionalEntity(row["id"], row["nome"], row["cpf"], row["telefone"], row["especialidade"], row["id_usuario"]);
	}

	validar() {
		return typeof this.#pro_nome === "string" && this.#pro_nome.length > 0
			&& typeof this.#pro_cpf === "string" && this.#pro_cpf.length > 0
			&& Number.isInteger(Number(this.#usu_id)) && Number(this.#usu_id) > 0;
	}
}
