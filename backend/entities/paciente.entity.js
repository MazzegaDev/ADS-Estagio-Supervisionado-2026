import Base from "./base.entity.js";

export default class PacienteEntity extends Base {
	#pac_id;
	#pac_nome;
	#pac_cpf;
	#pac_dataNascimento;
	#pac_telefone;
	#pac_observacoes;

	constructor(pac_id, pac_nome, pac_cpf, pac_dataNascimento, pac_telefone, pac_observacoes) {
		super();
		this.#pac_id = pac_id;
		this.#pac_nome = pac_nome;
		this.#pac_cpf = pac_cpf;
		this.#pac_dataNascimento = pac_dataNascimento;
		this.#pac_telefone = pac_telefone;
		this.#pac_observacoes = pac_observacoes;
	}

	get pac_id() {
		return this.#pac_id;
	}
	set pac_id(pac_id) {
		this.#pac_id = pac_id;
	}

	get pac_nome() {
		return this.#pac_nome;
	}
	set pac_nome(pac_nome) {
		this.#pac_nome = pac_nome;
	}

	get pac_cpf() {
		return this.#pac_cpf;
	}
	set pac_cpf(pac_cpf) {
		this.#pac_cpf = pac_cpf;
	}

	get pac_dataNascimento() {
		return this.#pac_dataNascimento;
	}
	set pac_dataNascimento(pac_dataNascimento) {
		this.#pac_dataNascimento = pac_dataNascimento;
	}

	get pac_telefone() {
		return this.#pac_telefone;
	}
	set pac_telefone(pac_telefone) {
		this.#pac_telefone = pac_telefone;
	}

	get pac_observacoes() {
		return this.#pac_observacoes;
	}
	set pac_observacoes(pac_observacoes) {
		this.#pac_observacoes = pac_observacoes;
	}
	static toMap(row){
		return new PacienteEntity(row["id"], row["nome"], row["cpf"], row["dataNascimento"], row["telefone"], row["observacoes"]);
	}
	validar() {
		return typeof this.#pac_nome === "string" && this.#pac_nome.length > 0
			&& typeof this.#pac_cpf === "string" && this.#pac_cpf.length > 0;
	}
}
