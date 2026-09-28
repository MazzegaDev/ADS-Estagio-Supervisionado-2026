import express from "express";
import ReceitaMedicaController from "../controller/receitaMedica.controller.js";
import AuthMiddleware from "../middleware/auth.middleware.js";

const r = express.Router();
const m = new AuthMiddleware();
const c = new ReceitaMedicaController();

r.post("/", m.validarToken, (req, res) => {
	c.criarReceitaMedica(req, res);
});

//So traz os dados brutos da receita
r.get("/consultarReceitas", m.validarToken, (req, res) => {
	c.consutarReceitas(req, res);
});

r.get("/exportar-pdf/:id", m.validarToken, (req, res) => {
	c.exportarPdf(req, res);
});

r.delete("/:id", m.validarToken, (req, res) => {
	c.deletar(req, res);
});

r.put("/", m.validarToken, (req, res) => {
	c.alterarItensReceita(req, res);
});

//Traz a relação da receita com os itens (medicamentos-receitaMedica)
r.get("/consultarReceitaCompleta/:id", m.validarToken, (req, res) => {
	c.consutarReceitaCompletaPorId(req, res);
});

export default r;
