import express from "express";
import ReceitaMedicaController from "../controller/receitaMedica.controller.js";
import AuthMiddleware from "../middleware/auth.middleware.js";

const r = express.Router();
const m = new AuthMiddleware();
const c = new ReceitaMedicaController();

r.post("/", m.validarToken, (req, res) => {
	c.criarReceitaMedica(req, res);
});

r.get("/", m.validarToken, (req, res) => {
	c.consutarReceita(req, res);
});

r.get("/exportar-pdf/:id", m.validarToken, (req, res) => {
	c.exportarPdf(req, res);
});

r.delete("/:id", m.validarToken, (req, res) => {
	c.deletar(req, res);
});

r.get("/:id", m.validarToken, (req, res) => {
	c.consutarReceitaPorId(req, res);
});

export default r;
