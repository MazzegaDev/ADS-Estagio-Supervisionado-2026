import express from "express";
import cookieParser from "cookie-parser";

import servicoRouter from "./routes/servico.route.js";

const app = express();

app.use("/servico", servicoRouter);

app.use(express.json());
app.use(cookieParser());

export default app;
