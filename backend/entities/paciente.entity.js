import Base from "./base.entity";

export default class PacienteEnt extends Base {
	#pac_id;
	#pac_nome;
	#pac_cpf;
	#pac_telefone;
	#pac_dataDeCadastro;

	constructor(pac_id, pac_nome, pac_telefone, pac_cpf, pac_dataDeCadastro) {
		super();
		this.#pac_id = pac_id;
		this.#pac_nome = pac_nome;
		this.#pac_telefone = pac_telefone;
		this.#pac_cpf = pac_cpf;
		this.#pac_dataDeCadastro = pac_dataDeCadastro;
	}

	get pac_id() {
		return this.#pac_id;
	}
	get pac_nome() {
		return this.#pac_nome;
	}

	get pac_telefone() {
		return this.#pac_telefone;
	}
	get pac_cpf() {
		return this.#pac_cpf;
	}

	get pac_dataDeCadastro() {
		return this.#pac_dataDeCadastro;
	}

	set pac_id(pac_id) {
		this.#pac_id = pac_id;
	}
	set pac_nome(pac_nome) {
		this.#pac_nome = pac_nome;
	}

	set pac_telefone(pac_telefone) {
		this.#pac_telefone = pac_telefone;
	}
	set pac_cpf(pac_cpf) {
		this.#pac_cpf = pac_cpf;
	}

	set pac_dataDeCadastro(pac_dataDeCadastro) {
		this.#pac_dataDeCadastro = pac_dataDeCadastro;
	}
}
