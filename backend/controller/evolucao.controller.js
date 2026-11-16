import EvolucaoRepository from "../repositories/evolucao.repository.js";
import PacienteRepository from "../repositories/paciente.repository.js";
import ProfissionalRepository from "../repositories/profissional.repository.js";
import ProgressaoEntity from "../entities/progressao.entity.js";
import FotoEntity from "../entities/foto.entity.js";
import {
	excluirArquivoFotoEvolucao,
	identificarImagem,
	obterCaminhoFotoEvolucao,
	salvarFotoEvolucao,
} from "../utils/evolucaoFotos.js";

export default class EvolucaoController {
	#evolucaoRepository;
	#pacienteRepository;
	#profissionalRepository;
	#fotoStorage;

	constructor({
		evolucaoRepository = new EvolucaoRepository(),
		pacienteRepository = new PacienteRepository(),
		profissionalRepository = new ProfissionalRepository(),
		fotoStorage = {
			identificar: identificarImagem,
			salvar: salvarFotoEvolucao,
			caminho: obterCaminhoFotoEvolucao,
			excluir: excluirArquivoFotoEvolucao,
		},
	} = {}) {
		this.#evolucaoRepository = evolucaoRepository;
		this.#pacienteRepository = pacienteRepository;
		this.#profissionalRepository = profissionalRepository;
		this.#fotoStorage = fotoStorage;
	}

	criarEntidade(body, prog_id = null) {
		return new ProgressaoEntity(
			prog_id,
			body.data ?? body.prog_data,
			body.prog_descricao ?? body.descricao ?? body.observacao,
			body.pac_id ?? body.id_paciente,
			body.pro_id ?? body.id_profissional,
		);
	}

	async validarReferencias(entidade) {
		const paciente = await this.#pacienteRepository.obter(entidade.pac_id);
		if (!paciente) return { status: 404, msg: "Paciente não encontrado." };

		const profissional = await this.#profissionalRepository.obter(entidade.pro_id);
		if (!profissional) return { status: 404, msg: "Profissional não encontrado." };

		return null;
	}

	async cadastrar(req, res) {
		try {
			const entidade = this.criarEntidade(req.body);
			if (!entidade.validar()) {
				return res.status(400).json({
					msg: "Informe paciente, profissional, data válida e descrição da evolução.",
				});
			}

			const erroReferencia = await this.validarReferencias(entidade);
			if (erroReferencia) return res.status(erroReferencia.status).json({ msg: erroReferencia.msg });

			const id = await this.#evolucaoRepository.gravar(entidade);
			if (!id) return res.status(500).json({ msg: "Não foi possível cadastrar a evolução." });

			const evolucao = await this.#evolucaoRepository.obterPorId(id);
			return res.status(201).json({
				msg: "Evolução cadastrada com sucesso.",
				evolucao,
			});
		} catch (error) {
			console.error("Erro ao cadastrar evolução:", error);
			return res.status(500).json({ msg: "Erro interno ao cadastrar a evolução." });
		}
	}

	async consultarPorPaciente(req, res) {
		try {
			const idPaciente = Number(req.params.id);
			if (!Number.isInteger(idPaciente) || idPaciente <= 0) {
				return res.status(400).json({ msg: "ID do paciente inválido." });
			}

			const paciente = await this.#pacienteRepository.obter(idPaciente);
			if (!paciente) return res.status(404).json({ msg: "Paciente não encontrado." });

			return res
				.status(200)
				.json(await this.#evolucaoRepository.listarPorPaciente(idPaciente));
		} catch (error) {
			console.error("Erro ao consultar evoluções do paciente:", error);
			return res.status(500).json({ msg: "Erro interno ao consultar as evoluções." });
		}
	}

	async atualizar(req, res) {
		try {
			const prog_id = Number(req.body.prog_id ?? req.body.id);
			if (!Number.isInteger(prog_id) || prog_id <= 0) {
				return res.status(400).json({ msg: "ID da evolução inválido." });
			}

			const existente = await this.#evolucaoRepository.obterPorId(prog_id);
			if (!existente) return res.status(404).json({ msg: "Evolução não encontrada." });

			const entidade = this.criarEntidade(
				{ ...req.body, pac_id: req.body.pac_id ?? existente.pac_id },
				prog_id,
			);
			if (!entidade.validar()) {
				return res.status(400).json({
					msg: "Informe paciente, profissional, data válida e descrição da evolução.",
				});
			}
			if (String(entidade.pac_id) !== String(existente.pac_id)) {
				return res.status(400).json({ msg: "Não é permitido transferir uma evolução para outro paciente." });
			}

			const erroReferencia = await this.validarReferencias(entidade);
			if (erroReferencia) return res.status(erroReferencia.status).json({ msg: erroReferencia.msg });

			const atualizado = await this.#evolucaoRepository.atualizar(entidade);
			if (!atualizado) return res.status(404).json({ msg: "Evolução não encontrada." });

			return res.status(200).json({
				msg: "Evolução atualizada com sucesso.",
				evolucao: await this.#evolucaoRepository.obterPorId(prog_id),
			});
		} catch (error) {
			console.error("Erro ao atualizar evolução:", error);
			return res.status(500).json({ msg: "Erro interno ao atualizar a evolução." });
		}
	}

	async deletar(req, res) {
		try {
			const id = Number(req.params.id);
			if (!Number.isInteger(id) || id <= 0) {
				return res.status(400).json({ msg: "ID da evolução inválido." });
			}

			const existente = await this.#evolucaoRepository.obterPorId(id);
			if (!existente) return res.status(404).json({ msg: "Evolução não encontrada." });

			const fotos = await this.#evolucaoRepository.listarFotosPorEvolucao(id);
			const excluido = await this.#evolucaoRepository.excluir(id);
			if (!excluido) return res.status(404).json({ msg: "Evolução não encontrada." });

			const falhasLimpeza = [];
			for (const foto of fotos) {
				try {
					await this.#fotoStorage.excluir(foto.foto_caminho);
				} catch (error) {
					console.error("Erro ao remover arquivo após exclusão da evolução:", error);
					falhasLimpeza.push(foto.foto_caminho);
				}
			}

			return res.status(200).json({
				msg: "Evolução excluída com sucesso.",
				...(falhasLimpeza.length > 0
					? { aviso: "A evolução foi removida, mas não foi possível limpar todos os arquivos de foto." }
					: {}),
			});
		} catch (error) {
			console.error("Erro ao excluir evolução:", error);
			return res.status(500).json({ msg: "Erro interno ao excluir a evolução." });
		}
	}

	async adicionarFotos(req, res) {
		const arquivosSalvos = [];
		let registrosPersistidos = false;
		try {
			const idEvolucao = Number(req.params.id);
			if (!Number.isInteger(idEvolucao) || idEvolucao <= 0) {
				return res.status(400).json({ msg: "ID da evolução inválido." });
			}

			const evolucao = await this.#evolucaoRepository.obterPorId(idEvolucao);
			if (!evolucao) return res.status(404).json({ msg: "Evolução não encontrada." });

			const legendas = {
				antes: obterLegendas(req.body, "legendasAntes"),
				depois: obterLegendas(req.body, "legendasDepois"),
			};
			const categorias = [
				{ tipo: "ANTES", arquivos: req.files?.antes ?? [], legendas: legendas.antes },
				{ tipo: "DEPOIS", arquivos: req.files?.depois ?? [], legendas: legendas.depois },
			];
			if (
				categorias.some(({ arquivos, legendas: itens }) =>
					arquivos.length !== itens.length ||
					itens.some((legenda) =>
						typeof legenda !== "string" || !legenda.trim() || legenda.trim().length > 255,
					),
				)
			) {
				return res.status(400).json({
					msg: "Informe uma legenda de até 255 caracteres para cada foto.",
				});
			}

			const arquivos = [
				...(req.files?.antes ?? []).map((arquivo, indice) => ({
					arquivo,
					tipo: "ANTES",
					legenda: legendas.antes[indice].trim(),
				})),
				...(req.files?.depois ?? []).map((arquivo, indice) => ({
					arquivo,
					tipo: "DEPOIS",
					legenda: legendas.depois[indice].trim(),
				})),
			];
			if (arquivos.length === 0) {
				return res.status(400).json({ msg: "Selecione ao menos uma foto de antes ou depois." });
			}

			const arquivosValidados = arquivos.map(({ arquivo, tipo, legenda }) => ({
				arquivo,
				tipo,
				legenda,
				imagem: this.#fotoStorage.identificar(arquivo.buffer),
			}));
			if (arquivosValidados.some(({ imagem }) => !imagem)) {
				return res.status(400).json({
					msg: "Formato de imagem inválido. Envie arquivos JPEG, PNG ou WEBP válidos.",
				});
			}

			const fotos = [];
			for (const { arquivo, tipo, imagem, legenda } of arquivosValidados) {
				const nomeArquivo = await this.#fotoStorage.salvar(arquivo.buffer, imagem.extensao);
				arquivosSalvos.push(nomeArquivo);
				fotos.push(
					new FotoEntity(
						null,
						nomeArquivo,
						tipo,
						idEvolucao,
						tipo === "ANTES" ? "Antes do procedimento" : "Depois do procedimento",
						legenda,
					),
				);
			}

			const ids = await this.#evolucaoRepository.registrarFotos(fotos);
			registrosPersistidos = true;
			const fotosCriadas = fotos.map((foto, index) => {
				foto.foto_id = ids[index];
				return foto;
			});
			return res.status(201).json({
				msg: "Fotos adicionadas à evolução com sucesso.",
				fotos: fotosCriadas,
			});
		} catch (error) {
			console.error("Erro ao adicionar fotos à evolução:", error);
			if (!registrosPersistidos) {
				for (const nomeArquivo of arquivosSalvos) {
					try {
						await this.#fotoStorage.excluir(nomeArquivo);
					} catch (erroLimpeza) {
						console.error("Erro ao remover arquivo após falha no upload:", erroLimpeza);
					}
				}
			}
			return res.status(500).json({ msg: "Erro interno ao adicionar fotos à evolução." });
		}
	}

	async obterFoto(req, res) {
		try {
			const id = Number(req.params.id);
			if (!Number.isInteger(id) || id <= 0) {
				return res.status(400).json({ msg: "ID da foto inválido." });
			}

			const foto = await this.#evolucaoRepository.obterFotoPorId(id);
			if (!foto) return res.status(404).json({ msg: "Foto não encontrada." });

			const caminho = this.#fotoStorage.caminho(foto.foto_caminho);
			if (!caminho) return res.status(404).json({ msg: "Arquivo de foto não encontrado." });

			const tipo = identificarImagemPorExtensao(foto.foto_caminho);
			if (!tipo) return res.status(404).json({ msg: "Arquivo de foto não encontrado." });
			res.type(tipo);
			return res.sendFile(caminho, (error) => {
				if (error && !res.headersSent) {
					console.error("Erro ao enviar foto da evolução:", error);
					res.status(error.statusCode === 404 ? 404 : 500).json({
						msg: error.statusCode === 404 ? "Arquivo de foto não encontrado." : "Erro ao carregar a foto.",
					});
				}
			});
		} catch (error) {
			console.error("Erro ao consultar foto da evolução:", error);
			return res.status(500).json({ msg: "Erro interno ao consultar a foto." });
		}
	}

	async deletarFoto(req, res) {
		try {
			const id = Number(req.params.id);
			if (!Number.isInteger(id) || id <= 0) {
				return res.status(400).json({ msg: "ID da foto inválido." });
			}

			const foto = await this.#evolucaoRepository.obterFotoPorId(id);
			if (!foto) return res.status(404).json({ msg: "Foto não encontrada." });

			const arquivoExcluido = await this.#evolucaoRepository.excluirFoto(id);
			if (!arquivoExcluido) return res.status(404).json({ msg: "Foto não encontrada." });

			try {
				await this.#fotoStorage.excluir(foto.foto_caminho);
			} catch (error) {
				console.error("Erro ao remover arquivo após exclusão da foto:", error);
				return res.status(200).json({
					msg: "Foto removida do prontuário.",
					aviso: "Não foi possível limpar o arquivo de imagem armazenado.",
				});
			}
			return res.status(200).json({ msg: "Foto excluída com sucesso." });
		} catch (error) {
			console.error("Erro ao excluir foto da evolução:", error);
			return res.status(500).json({ msg: "Erro interno ao excluir a foto." });
		}
	}
}

function obterLegendas(body, campo) {
	const valor = body?.[campo] ?? body?.[`${campo}[]`];
	if (valor === undefined) return [];
	return Array.isArray(valor) ? valor : [valor];
}

function identificarImagemPorExtensao(nomeArquivo) {
	const extensao = String(nomeArquivo).split(".").pop()?.toLowerCase();
	const tipos = {
		jpg: "image/jpeg",
		png: "image/png",
		webp: "image/webp",
	};
	return tipos[extensao] ?? null;
}
