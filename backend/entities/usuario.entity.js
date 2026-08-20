import Base from "./base.entity";

export default class UsuarioEnt extends Base {
	#usu_id;
	#usu_nome;
	#usu_email;
	//senhas deveram ser armazenadas com criptografia via bcrypt
	#usu_senha;

	constructor(usu_id, usu_nome, usu_email, usu_senha) {
		super();
		this.#usu_id = usu_id;
		this.#usu_nome = usu_nome;
		this.#usu_email = usu_email;
		this.#usu_senha = usu_senha;
	}

	get usuario_id() {
		return this.#usu_id;
	}

	get usuario_nome() {
		return this.#usu_nome;
	}

	get usuario_email() {
		return this.#usu_email;
	}

	get usuario_senha() {
		return this.#usu_senha;
	}

	set usuario_id(usu_id) {
		this.#usu_id = usu_id;
	}

	set usuario_nome(usu_nome) {
		this.#usu_nome = usu_nome;
	}

	set usuario_email(usu_email) {
		this.#usu_email = usu_email;
	}

	set usuario_senha(usu_senha) {
		this.#usu_senha = usu_senha;
	}
}
