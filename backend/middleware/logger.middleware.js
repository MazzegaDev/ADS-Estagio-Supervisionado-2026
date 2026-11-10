function formatarTimestamp() {
	return new Date().toLocaleString("pt-BR", { hour12: false });
}

export function requestLogger(req, res, next) {
	const inicio = Date.now();
	const metodo = req.method;

	res.on("finish", () => {
		const duracao = Date.now() - inicio;
		const status = res.statusCode;
		const tagStatus = status >= 500
			? "[HTTP 5XX ERRO]"
			: status >= 400
				? "[HTTP 4XX AVISO]"
				: status >= 300
					? "[HTTP 3XX REDIR]"
					: "[HTTP 2XX OK]";
		const mensagem = `[${formatarTimestamp()}] ${tagStatus} ${metodo} -> Status ${status} (${duracao}ms)`;

		if (status >= 400) console.warn(mensagem);
		else console.log(mensagem);
	});

	next();
}
