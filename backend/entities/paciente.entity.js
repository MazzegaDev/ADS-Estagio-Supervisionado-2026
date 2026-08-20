import Base from "./base.entity";

export default class PacienteEnt extends Base {
	#pac_id;
	#pac_nome;
	#pac_sobrenome;
	#pac_telefone;
	#pac_cpf;
	#pac_sexo;
	#pac_dataDeCadastro;
	#pac_status;

	constructor(
		pac_id,
		pac_nome,
		pac_sobrenome,
		pac_telefone,
		pac_cpf,
		pac_sexo,
		pac_dataDeCadastro,
		pac_status,
	) {
		super();
		this.#pac_id = pac_id;
		this.#pac_nome = pac_nome;
		this.#pac_sobrenome = pac_sobrenome;
		this.#pac_telefone = pac_telefone;
		this.#pac_cpf = pac_cpf;
		this.#pac_sexo = pac_sexo;
		this.#pac_dataDeCadastro = pac_dataDeCadastro;
		this.#pac_status = pac_status;
	}

	get pac_id() {
		return this.#pac_id;
	}
	get pac_nome() {
		return this.#pac_nome;
	}
	get pac_sobrenome() {
		return this.#pac_sobrenome;
	}
	get pac_telefone() {
		return this.#pac_telefone;
	}
	get pac_cpf() {
		return this.#pac_cpf;
	}
	get pac_sexo() {
		return this.#pac_sexo;
	}
	get pac_dataDeCadastro() {
		return this.#pac_dataDeCadastro;
	}
	get pac_status() {
		return this.#pac_status;
	}

	set pac_id(pac_id) {
		this.#pac_id = pac_id;
	}
	set pac_nome(pac_nome) {
		this.#pac_nome = pac_nome;
	}
	set pac_sobrenome(pac_sobrenome) {
		this.#pac_sobrenome = pac_sobrenome;
	}
	set pac_telefone(pac_telefone) {
		this.#pac_telefone = pac_telefone;
	}
	set pac_cpf(pac_cpf) {
		this.#pac_cpf = pac_cpf;
	}
	set pac_sexo(pac_sexo) {
		this.#pac_sexo = pac_sexo;
	}
	set pac_dataDeCadastro(pac_dataDeCadastro) {
		this.#pac_dataDeCadastro = pac_dataDeCadastro;
	}
	set pac_status(pac_status) {
		this.#pac_status = pac_status;
	}
}
