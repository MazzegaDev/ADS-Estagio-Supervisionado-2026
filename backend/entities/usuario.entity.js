import Base from "./base.entity.js";

export default class UsuarioEntity extends Base {
	#usu_id;
	#usu_email;
	#usu_senha;
	#usu_perfil;

	constructor(usu_id, usu_email, usu_senha, usu_perfil) {
		super();
		this.#usu_id = usu_id;
		this.#usu_email = usu_email;
		this.#usu_senha = usu_senha;
		this.#usu_perfil = usu_perfil;
	}

	get usu_id() {
		return this.#usu_id;
	}
	set usu_id(usu_id) {
		this.#usu_id = usu_id;
	}

	get usu_email() {
		return this.#usu_email;
	}
	set usu_email(usu_email) {
		this.#usu_email = usu_email;
	}

	get usu_senha() {
		return this.#usu_senha;
	}
	set usu_senha(usu_senha) {
		this.#usu_senha = usu_senha;
	}

	get usu_perfil() {
		return this.#usu_perfil;
	}
	set usu_perfil(usu_perfil) {
		this.#usu_perfil = usu_perfil;
	}
}
