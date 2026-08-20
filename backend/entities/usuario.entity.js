import Base from "./base.entity";

export default class UsuarioEnt extends Base {
	#usuario_id;
	#usuario_nome;
	#usuario_email;
	//senhas deveram ser armazenadas com criptografia via bcrypt
	#usuario_senha;

	constructor(usuario_id, usuario_nome, usuario_email,usuario_senha){
		this.#usuario_id = usuario_id;
		this.#usuario_nome = usuario_nome
		this.#usuario_email = usuario_email
		this.#usuario_senha = usuario_senha;
	}

	get usuario_id() {
		return this.#usuario_id;
	}

	get usuario_nome() {
		return this.#usuario_nome;
	}

	get usuario_email() {
		return this.#usuario_email;
	}

	get usuario_senha() {
		return this.#usuario_senha;
	}

	set usuario_id(id) {
      this.#usuario_id = id;
   }

	set usuario_nome(nome) {
      this.#usuario_nome = nome;
	}

	set usuario_email(email) {
      this.#usuario_email = email;
	}

	set usuario_senha(senha) {
      this.#usuario_senha = senha
	}
}