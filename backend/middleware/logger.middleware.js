// Middleware de log detalhado para monitoramento em produção e desenvolvimento

function formatarTimestamp() {
	const agora = new Date();
	return agora.toLocaleString("pt-BR", { hour12: false });
}

function sanitizarDados(dados) {
	if (!dados || typeof dados !== "object") return dados;

	if (Array.isArray(dados)) {
		return dados.map((item) => sanitizarDados(item));
	}

	const copia = { ...dados };
	const camposSensiveis = ["senha", "password", "token", "jwt", "secret", "cvv", "cartao"];

	for (const chave of Object.keys(copia)) {
		const chaveLower = chave.toLowerCase();
		if (camposSensiveis.some((campo) => chaveLower.includes(campo))) {
			copia[chave] = "********";
		} else if (typeof copia[chave] === "object" && copia[chave] !== null) {
			copia[chave] = sanitizarDados(copia[chave]);
		}
	}
	return copia;
}

export function requestLogger(req, res, next) {
	const inicio = Date.now();
	const timestamp = formatarTimestamp();
	const metodo = req.method;
	const url = req.originalUrl || req.url;
	const ip = req.headers["x-forwarded-for"] || req.socket.remoteAddress || req.ip;

	// Detalhes da requisição recebida
	const temQuery = req.query && Object.keys(req.query).length > 0;
	const temBody = req.body && Object.keys(req.body).length > 0;

	let linhaReq = `[${timestamp}] [HTTP REQ] ${metodo} ${url} | IP: ${ip}`;
	if (temQuery) {
		linhaReq += ` | Query: ${JSON.stringify(req.query)}`;
	}
	if (temBody && (metodo === "POST" || metodo === "PUT" || metodo === "PATCH")) {
		try {
			linhaReq += ` | Body: ${JSON.stringify(sanitizarDados(req.body))}`;
		} catch (_) {
			linhaReq += " | Body: [Objeto não serializável]";
		}
	}

	console.log(linhaReq);

	// Intercepta a resposta enviada para calcular tempo e registrar status/resultado
	const jsonOriginal = res.json.bind(res);
	const sendOriginal = res.send.bind(res);
	let respostaJaRegistrada = false;

	const registrarResposta = (corpo) => {
		if (respostaJaRegistrada) return;
		respostaJaRegistrada = true;

		const duracao = Date.now() - inicio;
		const status = res.statusCode;
		const ts = formatarTimestamp();

		let tagStatus = "[HTTP 2XX OK]";
		if (status >= 500) {
			tagStatus = "[HTTP 5XX ERRO]";
		} else if (status >= 400) {
			tagStatus = "[HTTP 4XX AVISO]";
		} else if (status >= 300) {
			tagStatus = "[HTTP 3XX REDIR]";
		}

		let resumoCorpo = "";
		if (corpo !== undefined && corpo !== null) {
			if (Array.isArray(corpo)) {
				resumoCorpo = `(Array com ${corpo.length} itens)`;
			} else if (typeof corpo === "object") {
				try {
					const sanitizado = sanitizarDados(corpo);
					const texto = JSON.stringify(sanitizado);
					resumoCorpo = texto.length > 300 ? `${texto.slice(0, 300)}...` : texto;
				} catch (_) {
					resumoCorpo = "[Objeto]";
				}
			} else {
				const texto = String(corpo);
				resumoCorpo = texto.length > 200 ? `${texto.slice(0, 200)}...` : texto;
			}
		}

		if (status >= 400) {
			console.warn(
				`[${ts}] ${tagStatus} ${metodo} ${url} -> Status ${status} (${duracao}ms) | Resposta: ${resumoCorpo}`,
			);
		} else {
			console.log(
				`[${ts}] ${tagStatus} ${metodo} ${url} -> Status ${status} (${duracao}ms) ${resumoCorpo ? `| ${resumoCorpo}` : ""}`,
			);
		}
	};

	res.json = function (dados) {
		registrarResposta(dados);
		return jsonOriginal(dados);
	};

	res.send = function (dados) {
		registrarResposta(dados);
		return sendOriginal(dados);
	};

	next();
}
