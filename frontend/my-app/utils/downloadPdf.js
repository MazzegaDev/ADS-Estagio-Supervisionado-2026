import { apiClient } from "./apiClient";

export async function baixarPDFAutenticado(endpoint, nomeAlternativo) {
	const resposta = await apiClient.getBlob(endpoint);
	if (!resposta?.blob) {
		throw new Error("Não foi possível gerar o PDF. Tente novamente.");
	}

	const correspondencia = resposta.contentDisposition?.match(
		/filename\*?=(?:UTF-8'')?"?([^";]+)"?/i,
	);
	const nomeArquivo = correspondencia?.[1]
		? decodeURIComponent(correspondencia[1])
		: nomeAlternativo;
	const url = window.URL.createObjectURL(resposta.blob);
	const link = document.createElement("a");
	link.href = url;
	link.download = nomeArquivo;
	document.body.appendChild(link);
	link.click();
	link.remove();
	window.setTimeout(() => window.URL.revokeObjectURL(url), 1000);
}
