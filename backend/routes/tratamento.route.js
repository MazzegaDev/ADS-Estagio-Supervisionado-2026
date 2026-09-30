import express from "express";
import TratamentoController from "../controller/tratamento.controller.js";
import AuthMiddleware from "../middleware/auth.middleware.js";

const auth = new AuthMiddleware();
const c = new TratamentoController();
const r = express.Router();

r.post("/", auth.validarToken, (req, res) => {
	c.cadastrar(req, res);
});

r.get("/", auth.validarToken, (req, res) => {
	c.consultarTratamentos(req, res);
});

r.get("/:id", auth.validarToken, (req, res) => {
	c.consultarTratamentoCompletoPorId(req, res);
});

r.put("/", auth.validarToken, (req, res) => {
	c.atualizar(req, res);
});

r.delete("/:id", auth.validarToken, (req, res) => {
	c.deletar(req, res);
});

export default r;
