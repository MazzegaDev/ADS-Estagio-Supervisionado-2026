import toast from "react-hot-toast";

export class ApiClient {
	static instance = null;
	baseUrl = process.env.NEXT_PUBLIC_API_URL;
	jwt = "";
	headers = {
		"Content-Type": "application/json",
	};

	constructor() {
		if (ApiClient.instance != null) {
			throw new Error("ApiClient já foi instanciado!!!");
		}
	}

	static getInstance() {
		if (ApiClient.instance == null) {
			ApiClient.instance = new ApiClient();
		}
		return ApiClient.instance;
	}

	static setJwt(jwt) {
		ApiClient.instance.jwt = jwt;
	}

	async request(metodo, endpoint, body = null, isFormData = false, { throwHttpErrors = false } = {}) {
		const inicio = Date.now();
		try {
			const opcoes = {
				method: metodo,
				credentials: "include",
				headers: isFormData ? undefined : this.headers,
			};

			if (body !== null) {
				opcoes.body = isFormData ? body : JSON.stringify(body);
			}

			console.log(
				`%c[API REQ] ${metodo} ${endpoint}`,
				"color: #2563eb; font-weight: bold;",
				body !== null ? body : "",
			);

			const response = await fetch(this.baseUrl + endpoint, opcoes);
			return await this.checarResposta(response, metodo, endpoint, inicio, { throwHttpErrors });
		} catch (error) {
			if (error.response) {
				throw error;
			}

			const duracao = Date.now() - inicio;
			console.error(
				`%c[API NETWORK ERROR] Falha de conexão em ${metodo} ${endpoint} (${duracao}ms):`,
				"color: #dc2626; font-weight: bold;",
				error,
			);
			toast.error("Não foi possível conectar ao servidor. Verifique sua conexão com a internet.");
			return null;
		}
	}

	async get(endpoint, options = {}) {
		return await this.request("GET", endpoint, null, false, options);
	}

	async getBlob(endpoint) {
		const inicio = Date.now();
		try {
			console.log(
				`%c[API REQ BLOB] GET ${endpoint}`,
				"color: #2563eb; font-weight: bold;",
			);

			const response = await fetch(this.baseUrl + endpoint, {
				method: "GET",
				credentials: "include",
				headers: this.headers,
			});

			const duracao = Date.now() - inicio;
			if (response.ok) {
				console.log(
					`%c[API RES BLOB 200] GET ${endpoint} (${duracao}ms)`,
					"color: #16a34a; font-weight: bold;",
				);
				return {
					blob: await response.blob(),
					contentDisposition: response.headers.get("Content-Disposition"),
				};
			}

			return await this.checarResposta(response, "GET", endpoint, inicio);
		} catch (error) {
			const duracao = Date.now() - inicio;
			console.error(
				`%c[API NETWORK ERROR] Falha ao baixar arquivo de ${endpoint} (${duracao}ms):`,
				"color: #dc2626; font-weight: bold;",
				error,
			);
			toast.error("Não foi possível conectar ao servidor para baixar o arquivo.");
			return null;
		}
	}

	async post(endpoint, body, options) {
		return await this.request("POST", endpoint, body, false, options);
	}

	async put(endpoint, body, options) {
		return await this.request("PUT", endpoint, body, false, options);
	}

	async delete(endpoint) {
		return await this.request("DELETE", endpoint);
	}

	async patch(endpoint, body) {
		return await this.request("PATCH", endpoint, body);
	}

	async postFormData(endpoint, body) {
		return await this.request("POST", endpoint, body, true);
	}

	extrairMensagemAmigavel(resposta, status) {
		const rawMsg = resposta?.msg || resposta?.message || resposta?.error || resposta?.erro;
		const texto = typeof rawMsg === "string" ? rawMsg.trim() : "";

		if (texto) {
			const lower = texto.toLowerCase();
			if (lower.includes("foreign key") || lower.includes("er_row_is_referenced") || lower.includes("parent row")) {
				return "Não é possível excluir ou alterar este registro pois ele possui outros registros vinculados no sistema.";
			}
			if (lower.includes("duplicate entry") || lower.includes("er_dup_entry")) {
				return "Já existe um registro com as informações fornecidas.";
			}
			if (
				lower.includes("sqlstate") ||
				lower.includes("syntax error") ||
				lower.includes("syntaxerror") ||
				lower.includes("cannot read properties") ||
				lower.includes("undefined is not") ||
				/^\s*at\s+[\w.<>]+/.test(texto)
			) {
				if (status >= 500) {
					return "Ocorreu um problema ao processar sua solicitação no servidor. Tente novamente em instantes.";
				}
				return "Dados inconsistentes na solicitação. Verifique os dados informados e tente novamente.";
			}
			return texto;
		}

		switch (status) {
			case 400:
				return "Dados inválidos ou incompletos. Verifique as informações e tente novamente.";
			case 401:
				return "Sessão expirada. Redirecionando para o login...";
			case 403:
				return "Você não tem permissão para realizar esta operação.";
			case 404:
				return "O registro solicitado não foi encontrado.";
			case 409:
				return "Conflito ao salvar os dados. Verifique se o registro já existe.";
			case 500:
			case 502:
			case 503:
			case 504:
				return "Ocorreu um problema ao processar sua solicitação no servidor. Tente novamente em instantes.";
			default:
				return "Não foi possível concluir a solicitação. Verifique sua conexão e tente novamente.";
		}
	}

	async checarResposta(response, metodo = "", endpoint = "", inicio = 0, { throwHttpErrors = false } = {}) {
		const duracao = inicio ? Date.now() - inicio : 0;

		if (response.ok) {
			try {
				const json = await response.json();
				console.log(
					`%c[API RES ${response.status}] ${metodo} ${endpoint} (${duracao}ms)`,
					"color: #16a34a; font-weight: bold;",
					json,
				);
				return json;
			} catch (e) {
				console.log(
					`%c[API RES ${response.status}] ${metodo} ${endpoint} (${duracao}ms)`,
					"color: #16a34a; font-weight: bold;",
				);
				return true;
			}
		} else {
			let resposta = null;
			try {
				resposta = await response.json();
			} catch (e) {
				resposta = null;
			}

			if (response.status === 401 && typeof window !== "undefined") {
				console.warn(
					`%c[API 401 UNAUTHORIZED] ${metodo} ${endpoint} - Redirecionando para login...`,
					"color: #dc2626; font-weight: bold;",
				);
				window.location.replace("/");
				return null;
			}

			console.warn(
				`%c[API ERRO ${response.status}] ${metodo} ${endpoint} (${duracao}ms)`,
				"color: #dc2626; font-weight: bold;",
				resposta,
			);
			if (throwHttpErrors) {
				const error = new Error(this.extrairMensagemAmigavel(resposta, response.status));
				error.response = { status: response.status, data: resposta };
				throw error;
			}

			const mensagem = this.extrairMensagemAmigavel(resposta, response.status);
			toast.error(mensagem);
			return null;
		}
	}
}

export const apiClient = ApiClient.getInstance();
