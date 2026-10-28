import { mkdir, unlink, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { randomUUID } from "node:crypto";

const diretorioFotos = fileURLToPath(new URL("../uploads/evolucao/", import.meta.url));

export function identificarImagem(buffer) {
	if (!Buffer.isBuffer(buffer)) return null;

	if (
		buffer.length >= 3 &&
		buffer[0] === 0xff &&
		buffer[1] === 0xd8 &&
		buffer[2] === 0xff
	) {
		return { tipo: "image/jpeg", extensao: ".jpg" };
	}

	if (
		buffer.length >= 8 &&
		buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))
	) {
		return { tipo: "image/png", extensao: ".png" };
	}

	if (
		buffer.length >= 12 &&
		buffer.toString("ascii", 0, 4) === "RIFF" &&
		buffer.toString("ascii", 8, 12) === "WEBP"
	) {
		return { tipo: "image/webp", extensao: ".webp" };
	}

	return null;
}

export async function salvarFotoEvolucao(buffer, extensao) {
	await mkdir(diretorioFotos, { recursive: true });
	const nomeArquivo = `${randomUUID()}${extensao}`;
	await writeFile(path.join(diretorioFotos, nomeArquivo), buffer, { flag: "wx" });
	return nomeArquivo;
}

export function obterCaminhoFotoEvolucao(nomeArquivo) {
	if (
		typeof nomeArquivo !== "string" ||
		!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\.(jpg|png|webp)$/i.test(
			nomeArquivo,
		)
	) {
		return null;
	}

	return path.join(diretorioFotos, nomeArquivo);
}

export async function excluirArquivoFotoEvolucao(nomeArquivo) {
	const caminho = obterCaminhoFotoEvolucao(nomeArquivo);
	if (!caminho) return false;

	try {
		await unlink(caminho);
		return true;
	} catch (error) {
		if (error.code === "ENOENT") return true;
		throw error;
	}
}
