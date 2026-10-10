import AtendimentoController from "../controller/atendimento.controller.js";
import AuthMiddleware from "../middleware/auth.middleware.js";
import express from "express";

const c = new AtendimentoController();
const a = new AuthMiddleware();
const r = express.Router();

r.get("/", a.validarToken, (req, res) => {
	c.consultar(req, res);
});

r.post("/", a.validarToken, (req, res) => {
	c.cadastrar(req, res);
});

r.get("/:id", a.validarToken, (req, res) => {
	c.consultarMaisDetalhes(req, res);
});

r.patch("/:id", (req, res) => {
	c.mudarStatusAtendimento(req, res);
});

r.delete("/:id", a.validarToken, (req, res) => {
	c.deletar(req, res);
});

r.put("/", a.validarToken, (req, res) => {
	c.alterar(req, res);
});

export default r;
