import Base from "./base.entity";

export default class UsuarioEnt extends Base {
	#usu_id;
	#usu_nome;
	#usu_email;
	//senhas deveram ser armazenadas com criptografia via bcrypt
	#usu_senha;
	#usu_perfil;
	#usu_ativo;

	constructor(usu_id, usu_nome, usu_email, usu_senha, usu_perfil, usu_ativo) {
		super();
		this.#usu_id = usu_id;
		this.#usu_nome = usu_nome;
		this.#usu_email = usu_email;
		this.#usu_senha = usu_senha;
		this.#usu_perfil = usu_perfil;
		this.#usu_ativo = usu_ativo;
	}

	get usu_id() {
		return this.#usu_id;
	}

	get usu_nome() {
		return this.#usu_nome;
	}

	get usu_email() {
		return this.#usu_email;
	}

	get usu_senha() {
		return this.#usu_senha;
	}

	get usu_perfil() {
		return this.#usu_perfil;
	}

	get usu_ativo() {
		return this.#usu_ativo;
	}

	set usu_id(usu_id) {
		this.#usu_id = usu_id;
	}

	set usu_nome(usu_nome) {
		this.#usu_nome = usu_nome;
	}

	set usu_email(usu_email) {
		this.#usu_email = usu_email;
	}

	set usu_senha(usu_senha) {
		this.#usu_senha = usu_senha;
	}

	set usu_perfil(usu_perfil) {
		this.#usu_perfil = usu_perfil;
	}

	set usu_ativo(usu_ativo) {
		this.#usu_ativo = usu_ativo;
	}
}
