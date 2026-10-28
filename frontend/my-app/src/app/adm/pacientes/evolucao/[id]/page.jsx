"use client";

import { use, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Activity, ArrowLeft, CalendarDays, ImagePlus, Pencil, Save, Trash2, X } from "lucide-react";
import toast, { Toaster } from "react-hot-toast";
import { apiClient } from "../../../../../../utils/apiClient";

function dataHoje() {
	const hoje = new Date();
	return `${hoje.getFullYear()}-${String(hoje.getMonth() + 1).padStart(2, "0")}-${String(hoje.getDate()).padStart(2, "0")}`;
}

function dataInput(data) {
	const correspondencia = String(data ?? "").match(/^(\d{4}-\d{2}-\d{2})/);
	return correspondencia ? correspondencia[1] : "";
}

function dataFormatada(data) {
	const valor = dataInput(data);
	if (!valor) return "Data não informada";
	const [ano, mes, dia] = valor.split("-");
	return `${dia}/${mes}/${ano}`;
}

const campo =
	"w-full rounded-lg border border-[#eadbd7] bg-[#fcf0ee] px-4 py-3 text-sm text-[#514743] outline-none transition focus:border-[#b9827d] focus:bg-white focus:ring-2 focus:ring-[#b9827d]/20";

function FotoEvolucao({ foto, aoExcluir, excluindo }) {
	const [url, setUrl] = useState("");
	const [erro, setErro] = useState(false);

	useEffect(() => {
		let cancelado = false;
		let urlTemporaria = "";

		async function carregarFoto() {
			try {
				const resposta = await apiClient.getBlob(`/evolucao/foto/${foto.foto_id}`);
				if (!resposta?.blob) {
					if (!cancelado) setErro(true);
					return;
				}
				urlTemporaria = URL.createObjectURL(resposta.blob);
				if (cancelado) {
					URL.revokeObjectURL(urlTemporaria);
					return;
				}
				setUrl(urlTemporaria);
			} catch (error) {
				console.error("Erro ao carregar foto da evolução:", error);
				if (!cancelado) setErro(true);
			}
		}

		carregarFoto();
		return () => {
			cancelado = true;
			if (urlTemporaria) URL.revokeObjectURL(urlTemporaria);
		};
	}, [foto.foto_id]);

	return (
		<div className="overflow-hidden rounded-lg border border-[#eadbd7] bg-white">
			{url ? (
				<a href={url} target="_blank" rel="noreferrer" aria-label={`Ampliar foto: ${foto.descricao || foto.foto_tipo}`}>
					<img
						src={url}
						alt={foto.descricao || `Foto ${foto.foto_tipo.toLowerCase()}`}
						className="h-48 w-full object-cover"
					/>
				</a>
			) : (
				<div className="flex h-48 items-center justify-center bg-[#fcf0ee] px-3 text-center text-xs text-[#8b7b76]">
					{erro ? "Não foi possível carregar a foto." : "Carregando foto..."}
				</div>
			)}
			<div className="flex items-center justify-between gap-2 p-2">
				<p className="truncate text-xs text-[#8b7b76]">{foto.descricao || "Foto clínica"}</p>
				<button
					type="button"
					title="Excluir foto"
					aria-label="Excluir foto"
					disabled={excluindo}
					onClick={() => aoExcluir(foto)}
					className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-[#b05f58] hover:bg-[#fcf0ee] disabled:opacity-50"
				>
					<Trash2 size={15} />
				</button>
			</div>
		</div>
	);
}

export default function EvolucaoPacientePage({ params }) {
	const { id } = use(params);
	const [paciente, setPaciente] = useState(null);
	const [profissionais, setProfissionais] = useState([]);
	const [evolucoes, setEvolucoes] = useState([]);
	const [carregando, setCarregando] = useState(true);
	const [erroCarregamento, setErroCarregamento] = useState(false);
	const [salvando, setSalvando] = useState(false);
	const [excluindoId, setExcluindoId] = useState(null);
	const [editandoId, setEditandoId] = useState(null);
	const [data, setData] = useState(dataHoje);
	const [profissionalId, setProfissionalId] = useState("");
	const [descricao, setDescricao] = useState("");
	const [arquivosFotos, setArquivosFotos] = useState({});
	const [fotosNovas, setFotosNovas] = useState({ antes: [], depois: [] });
	const [evolucaoPendenteFotosId, setEvolucaoPendenteFotosId] = useState(null);
	const [enviandoFotosId, setEnviandoFotosId] = useState(null);
	const [excluindoFotoId, setExcluindoFotoId] = useState(null);

	const carregarDados = useCallback(async () => {
		setCarregando(true);
		setErroCarregamento(false);
		try {
			const [pacienteResponse, profissionaisResponse, evolucoesResponse] = await Promise.all([
				apiClient.get(`/paciente/${encodeURIComponent(id)}`),
				apiClient.get("/profissional"),
				apiClient.get(`/evolucao/paciente/${encodeURIComponent(id)}`),
			]);
			if (!pacienteResponse || !Array.isArray(profissionaisResponse) || !Array.isArray(evolucoesResponse)) {
				throw new Error("Não foi possível carregar o prontuário do paciente.");
			}
			setPaciente(pacienteResponse);
			setProfissionais(profissionaisResponse);
			setEvolucoes(evolucoesResponse);
		} catch (error) {
			console.error("Erro ao carregar evolução clínica do paciente:", error);
			setErroCarregamento(true);
			toast.error("Não foi possível carregar os dados da evolução clínica.");
		} finally {
			setCarregando(false);
		}
	}, [id]);

	useEffect(() => {
		carregarDados();
	}, [carregarDados]);

	function limparFormulario() {
		setEditandoId(null);
		setData(dataHoje());
		setProfissionalId("");
		setDescricao("");
		setFotosNovas({ antes: [], depois: [] });
		setEvolucaoPendenteFotosId(null);
	}

	function iniciarEdicao(evolucao) {
		setEditandoId(evolucao.prog_id);
		setData(dataInput(evolucao.data));
		setProfissionalId(evolucao.pro_id ? String(evolucao.pro_id) : "");
		setDescricao(evolucao.prog_descricao ?? "");
		window.scrollTo({ top: 0, behavior: "smooth" });
	}

	async function salvarEvolucao(event) {
		event.preventDefault();
		if (evolucaoPendenteFotosId) {
			setSalvando(true);
			try {
				await enviarFotos(evolucaoPendenteFotosId, fotosNovas);
				toast.success("Fotos adicionadas à evolução com sucesso.");
				limparFormulario();
				await carregarDados();
			} catch (error) {
				console.error("Erro ao enviar fotos da evolução já cadastrada:", error);
				toast.error("A evolução já foi salva, mas não foi possível enviar as fotos. Tente novamente.");
			} finally {
				setSalvando(false);
			}
			return;
		}

		if (!data || !profissionalId || !descricao.trim()) {
			toast.error("Preencha a data, o profissional responsável e a descrição.");
			return;
		}

		setSalvando(true);
		try {
			const payload = {
				data,
				prog_descricao: descricao.trim(),
				pac_id: Number(id),
				pro_id: Number(profissionalId),
			};
			const response = editandoId
				? await apiClient.put("/evolucao", { ...payload, prog_id: editandoId })
				: await apiClient.post("/evolucao", payload);

			if (!response?.msg) return;
			if (editandoId) {
				toast.success(response.msg);
				limparFormulario();
			} else {
				const idCriado = Number(response.evolucao?.prog_id);
				if (!Number.isInteger(idCriado) || idCriado <= 0) {
					throw new Error("A API não retornou o ID da evolução criada para vincular as fotos.");
				}
				toast.success(response.msg);
				if (fotosNovas.antes.length || fotosNovas.depois.length) {
					setEvolucaoPendenteFotosId(idCriado);
					try {
						await enviarFotos(idCriado, fotosNovas);
						toast.success("Fotos adicionadas à evolução com sucesso.");
						limparFormulario();
					} catch (error) {
						console.error("Erro ao enviar fotos da nova evolução:", error);
						toast.error("A evolução foi salva, mas as fotos não foram enviadas. Tente novamente.");
					}
				} else {
					limparFormulario();
				}
			}
			await carregarDados();
		} catch (error) {
			console.error("Erro ao salvar evolução clínica:", error);
			toast.error("Não foi possível salvar a evolução.");
		} finally {
			setSalvando(false);
		}
	}

	async function excluirEvolucao(evolucao) {
		if (!window.confirm("Deseja excluir esta evolução clínica? As fotos vinculadas a ela também serão excluídas.")) return;
		setExcluindoId(evolucao.prog_id);
		try {
			const response = await apiClient.delete(`/evolucao/${evolucao.prog_id}`);
			if (!response?.msg) return;
			toast.success(response.msg);
			if (response.aviso) toast.error(response.aviso);
			await carregarDados();
		} catch (error) {
			console.error("Erro ao excluir evolução clínica:", error);
			toast.error("Não foi possível excluir a evolução.");
		} finally {
			setExcluindoId(null);
		}
	}

	function selecionarFotos(idEvolucao, tipo, listaArquivos) {
		setArquivosFotos((atuais) => ({
			...atuais,
			[idEvolucao]: {
				...atuais[idEvolucao],
				[tipo]: Array.from(listaArquivos ?? []),
			},
		}));
	}

	function selecionarFotosNovas(tipo, listaArquivos, input) {
		const arquivos = Array.from(listaArquivos ?? []);
		if (arquivos.length > 4) {
			toast.error("Selecione no máximo 4 fotos por categoria.");
			input.value = "";
			return;
		}
		if (arquivos.some((arquivo) => arquivo.size > 5 * 1024 * 1024)) {
			toast.error("Cada foto deve ter no máximo 5 MB.");
			input.value = "";
			return;
		}
		setFotosNovas((atuais) => ({ ...atuais, [tipo]: arquivos }));
	}

	async function enviarFotos(idEvolucao, selecionadas) {
		const antes = selecionadas.antes ?? [];
		const depois = selecionadas.depois ?? [];
		if (!antes.length && !depois.length) {
			throw new Error("Selecione ao menos uma foto de antes ou depois.");
		}

		const dados = new FormData();
		antes.forEach((arquivo) => dados.append("antes", arquivo));
		depois.forEach((arquivo) => dados.append("depois", arquivo));

		const resposta = await apiClient.postFormData(`/evolucao/${idEvolucao}/fotos`, dados);
		if (!resposta?.msg) throw new Error("A API não confirmou o envio das fotos.");
		return resposta;
	}

	async function adicionarFotos(evolucao) {
		const selecionadas = arquivosFotos[evolucao.prog_id] ?? {};
		setEnviandoFotosId(evolucao.prog_id);
		try {
			const resposta = await enviarFotos(evolucao.prog_id, selecionadas);
			toast.success(resposta.msg);
			setArquivosFotos((atuais) => {
				const proximo = { ...atuais };
				delete proximo[evolucao.prog_id];
				return proximo;
			});
			await carregarDados();
		} catch (error) {
			console.error("Erro ao adicionar fotos à evolução:", error);
			toast.error("Não foi possível adicionar as fotos.");
		} finally {
			setEnviandoFotosId(null);
		}
	}

	async function excluirFoto(foto) {
		if (!window.confirm("Deseja excluir esta foto clínica?")) return;
		setExcluindoFotoId(foto.foto_id);
		try {
			const resposta = await apiClient.delete(`/evolucao/foto/${foto.foto_id}`);
			if (!resposta?.msg) return;
			toast.success(resposta.msg);
			if (resposta.aviso) toast.error(resposta.aviso);
			await carregarDados();
		} catch (error) {
			console.error("Erro ao excluir foto da evolução:", error);
			toast.error("Não foi possível excluir a foto.");
		} finally {
			setExcluindoFotoId(null);
		}
	}

	return (
		<div className="w-full p-4 sm:p-6">
			<Toaster position="top-right" reverseOrder={false} />
			<div className="overflow-hidden rounded-xl border border-[#eadbd7] bg-white shadow-[0_10px_30px_rgba(81,71,67,0.07)]">
				<header className="flex flex-col gap-4 bg-[#fefae0] px-4 py-4 sm:flex-row sm:items-center sm:px-6">
					<Link
						href="/adm/pacientes"
						aria-label="Voltar para pacientes"
						className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#d8a6a1] text-[#514743] transition hover:bg-white/40"
					>
						<ArrowLeft size={20} />
					</Link>
					<div>
						<h1 className="flex items-center gap-2 text-xl font-semibold text-[#514743]">
							<Activity size={22} className="text-[#b89555]" />
							Evolução clínica do paciente
						</h1>
						<p className="mt-1 text-sm text-[#8b7b76]">
							{paciente ? `${paciente.pac_nome} · prontuário #${paciente.pac_id}` : "Carregando paciente..."}
						</p>
					</div>
				</header>

				<main className="grid gap-6 p-5 sm:p-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
					<section className="h-fit rounded-xl border border-[#eadbd7] bg-white p-5">
						<h2 className="mb-5 text-lg font-bold text-[#514743]">
							{editandoId ? "Editar evolução" : "Novo registro de evolução"}
						</h2>
						{erroCarregamento ? (
							<div className="text-sm text-[#8b5f5b]">
								<p>Não foi possível carregar as informações necessárias.</p>
								<button type="button" onClick={carregarDados} className="mt-3 rounded-lg border border-[#d8a6a1] px-4 py-2 font-semibold hover:bg-[#fcf0ee]">
									Tentar novamente
								</button>
							</div>
						) : (
							<form className="space-y-4" onSubmit={salvarEvolucao}>
								<div>
									<label htmlFor="evolucao-profissional" className="mb-1.5 block text-sm font-semibold text-[#514743]">
										Profissional responsável *
									</label>
									<select
										id="evolucao-profissional"
										required
										disabled={Boolean(evolucaoPendenteFotosId)}
										value={profissionalId}
										onChange={(event) => setProfissionalId(event.target.value)}
										className={campo}
									>
										<option value="">Selecione um profissional...</option>
										{profissionais.map((profissional) => (
											<option key={profissional.pro_id} value={profissional.pro_id}>
												{profissional.pro_nome}
											</option>
										))}
									</select>
								</div>
								<div>
									<label htmlFor="evolucao-data" className="mb-1.5 block text-sm font-semibold text-[#514743]">
										Data do registro *
									</label>
									<input
										id="evolucao-data"
										type="date"
										required
										disabled={Boolean(evolucaoPendenteFotosId)}
										value={data}
										onChange={(event) => setData(event.target.value)}
										className={campo}
									/>
								</div>
								<div>
									<label htmlFor="evolucao-descricao" className="mb-1.5 block text-sm font-semibold text-[#514743]">
										Descrição / anotações *
									</label>
									<textarea
										id="evolucao-descricao"
										required
										disabled={Boolean(evolucaoPendenteFotosId)}
										rows={7}
										value={descricao}
										onChange={(event) => setDescricao(event.target.value)}
										placeholder="Descreva o procedimento realizado, reações e observações clínicas..."
										className={`${campo} resize-y`}
									/>
								</div>
								{!editandoId && (
									<div className="space-y-4 rounded-lg border border-[#eadbd7] bg-[#fcf0ee] p-4">
										<div>
											<h3 className="text-sm font-bold text-[#514743]">Fotos do procedimento</h3>
											<p className="mt-1 text-xs text-[#8b7b76]">
												Adicione fotos Antes e/ou Depois agora. JPEG, PNG ou WEBP; até 4 fotos de cada categoria, com no máximo 5 MB por imagem.
											</p>
										</div>
										{[
											{ titulo: "Antes", chave: "antes" },
											{ titulo: "Depois", chave: "depois" },
										].map(({ titulo, chave }) => (
											<div key={chave}>
												<label
													htmlFor={`fotos-novas-${chave}`}
													className="mb-1.5 block text-xs font-semibold text-[#514743]"
												>
													Fotos de {titulo.toLowerCase()}
												</label>
												<input
													id={`fotos-novas-${chave}`}
													type="file"
													accept="image/jpeg,image/png,image/webp"
													multiple
													onChange={(event) =>
														selecionarFotosNovas(chave, event.target.files, event.target)
													}
													className="block w-full text-xs text-[#514743] file:mr-3 file:rounded-md file:border-0 file:bg-white file:px-3 file:py-2 file:text-xs file:font-semibold file:text-[#8b5f5b]"
												/>
												<p className="mt-1 text-xs text-[#8b7b76]">
													{fotosNovas[chave].length
														? `${fotosNovas[chave].length} foto(s) selecionada(s)`
														: "Nenhuma foto selecionada"}
												</p>
											</div>
										))}
										{evolucaoPendenteFotosId && (
											<p className="text-xs font-medium text-[#8b5f5b]">
												A evolução já foi salva. O envio das fotos está pendente; tente novamente sem criar outro registro.
											</p>
										)}
									</div>
								)}
								<div className="flex flex-wrap gap-3 pt-1">
									<button
										type="submit"
										disabled={salvando || carregando || profissionais.length === 0}
										className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#b9827d] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#a66f6b] disabled:cursor-not-allowed disabled:opacity-60"
									>
										<Save size={17} />
										{salvando
											? "Salvando..."
											: evolucaoPendenteFotosId
												? "Tentar enviar fotos"
												: editandoId
													? "Salvar alterações"
													: "Salvar evolução"}
									</button>
									{evolucaoPendenteFotosId && (
										<button
											type="button"
											disabled={salvando}
											onClick={() => {
												if (window.confirm("A evolução já está salva. Descartar as fotos selecionadas? Você poderá adicioná-las depois pelo histórico.")) {
													limparFormulario();
												}
											}}
											className="inline-flex items-center gap-2 rounded-lg border border-[#eadbd7] px-4 py-2.5 text-sm font-semibold text-[#514743] hover:bg-[#fcf0ee] disabled:opacity-50"
										>
											<X size={17} /> Descartar fotos
										</button>
									)}
									{editandoId && (
										<button type="button" onClick={limparFormulario} className="inline-flex items-center gap-2 rounded-lg border border-[#eadbd7] px-4 py-2.5 text-sm font-semibold text-[#514743] hover:bg-[#fcf0ee]">
											<X size={17} /> Cancelar edição
										</button>
									)}
								</div>
								{!carregando && profissionais.length === 0 && (
									<p className="text-sm text-[#8b5f5b]">Cadastre um profissional antes de registrar evoluções.</p>
								)}
							</form>
						)}
					</section>

					<section>
						<h2 className="mb-5 text-lg font-bold text-[#514743]">Histórico de evoluções</h2>
						{carregando ? (
							<p className="rounded-xl border border-[#eadbd7] p-6 text-center text-sm text-[#8b7b76]">
								Carregando histórico...
							</p>
						) : erroCarregamento ? (
							<p className="rounded-xl border border-[#eadbd7] p-6 text-center text-sm text-[#8b5f5b]">
								O histórico não pôde ser carregado.
							</p>
						) : evolucoes.length === 0 ? (
							<div className="rounded-xl border border-dashed border-[#d8a6a1] bg-[#fcf0ee] p-8 text-center">
								<CalendarDays size={28} className="mx-auto text-[#b9827d]" />
								<p className="mt-3 text-sm font-medium text-[#514743]">
									Nenhuma evolução registrada para este paciente
								</p>
							</div>
						) : (
							<ol className="space-y-4">
								{evolucoes.map((evolucao) => (
									<li key={evolucao.prog_id} className="rounded-xl border border-[#eadbd7] bg-white p-5 shadow-sm">
										<div className="flex flex-wrap items-start justify-between gap-3">
											<div>
												<p className="text-sm font-bold text-[#514743]">{dataFormatada(evolucao.data)}</p>
												<p className="mt-1 text-xs text-[#8b7b76]">
													Profissional: {evolucao.pro_nome || "Não informado"}
												</p>
											</div>
											<div className="flex gap-2">
												<button
													type="button"
													title="Editar evolução"
													aria-label="Editar evolução"
													onClick={() => iniciarEdicao(evolucao)}
													className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#eadbd7] text-[#b89555] hover:bg-[#fcf0ee]"
												>
													<Pencil size={16} />
												</button>
												<button
													type="button"
													title="Excluir evolução"
													aria-label="Excluir evolução"
													disabled={excluindoId === evolucao.prog_id}
													onClick={() => excluirEvolucao(evolucao)}
													className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#eadbd7] text-[#b05f58] hover:bg-[#fcf0ee] disabled:opacity-50"
												>
													<Trash2 size={16} />
												</button>
											</div>
										</div>
										<p className="mt-4 whitespace-pre-wrap break-words text-sm leading-6 text-[#514743]">
											{evolucao.prog_descricao}
										</p>
										<div className="mt-5 grid gap-4 sm:grid-cols-2">
											{[
												{ tipo: "ANTES", titulo: "Antes", chave: "antes" },
												{ tipo: "DEPOIS", titulo: "Depois", chave: "depois" },
											].map(({ tipo, titulo, chave }) => {
												const fotos = (evolucao.fotos ?? []).filter(
													(foto) => foto.foto_tipo === tipo,
												);
												return (
													<div key={tipo} className="min-w-0 rounded-lg bg-[#fcf0ee] p-3">
														<h3 className="mb-3 text-sm font-bold text-[#514743]">
															{titulo} ({fotos.length})
														</h3>
														{fotos.length > 0 ? (
															<div className="grid grid-cols-1 gap-3 xl:grid-cols-2">
																{fotos.map((foto) => (
																	<FotoEvolucao
																		key={foto.foto_id}
																		foto={foto}
																		aoExcluir={excluirFoto}
																		excluindo={excluindoFotoId === foto.foto_id}
																	/>
																))}
															</div>
														) : (
															<p className="mb-3 text-xs text-[#8b7b76]">
																Nenhuma foto de {titulo.toLowerCase()} adicionada.
															</p>
														)}
														<label
															htmlFor={`fotos-${chave}-${evolucao.prog_id}`}
															className="mb-1.5 block text-xs font-semibold text-[#514743]"
														>
															Adicionar fotos de {titulo.toLowerCase()}
														</label>
														<input
															id={`fotos-${chave}-${evolucao.prog_id}`}
															type="file"
															accept="image/jpeg,image/png,image/webp"
															multiple
															onChange={(event) =>
																selecionarFotos(
																	evolucao.prog_id,
																	chave,
																	event.target.files,
																)
															}
															className="block w-full text-xs text-[#514743] file:mr-2 file:rounded-md file:border-0 file:bg-white file:px-3 file:py-2 file:font-semibold file:text-[#8b5f5b]"
														/>
														{(arquivosFotos[evolucao.prog_id]?.[chave]?.length ?? 0) > 0 && (
															<p className="mt-1 text-[11px] text-[#8b7b76]">
																{arquivosFotos[evolucao.prog_id][chave].length} arquivo(s) selecionado(s)
															</p>
														)}
													</div>
												);
											})}
										</div>
										<div className="mt-3 flex flex-wrap items-center justify-between gap-3">
											<p className="text-xs text-[#8b7b76]">
												JPEG, PNG ou WEBP; até 5 MB por foto e 4 fotos por envio em cada categoria.
											</p>
											<button
												type="button"
												disabled={
													enviandoFotosId === evolucao.prog_id ||
													(!(arquivosFotos[evolucao.prog_id]?.antes?.length) &&
														!(arquivosFotos[evolucao.prog_id]?.depois?.length))
												}
												onClick={() => adicionarFotos(evolucao)}
												className="inline-flex items-center gap-2 rounded-lg border border-[#d8a6a1] px-4 py-2 text-sm font-semibold text-[#8b5f5b] transition hover:bg-[#fcf0ee] disabled:cursor-not-allowed disabled:opacity-50"
											>
												<ImagePlus size={16} />
												{enviandoFotosId === evolucao.prog_id ? "Enviando fotos..." : "Enviar fotos"}
											</button>
										</div>
									</li>
								))}
							</ol>
						)}
					</section>
				</main>
			</div>
		</div>
	);
}
