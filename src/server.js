// Demo admission application service.
// A stand-in for a real consumer of the `master_admission_users` admissions table,
// so the DDL impact-analysis pipeline has a concrete codebase to reason about.
import express from "express";
import routes from "./routes.js";

const app = express();
app.use(express.json());

app.get("/", (_req, res) => res.json({ service: "demo-admission-service", ok: true }));
app.get("/health", (_req, res) => res.json({ ok: true }));
app.use("/", routes);

const PORT = Number(process.env.PORT) || 4000;
app.listen(PORT, () => console.log(`demo-admission-service listening on :${PORT}`));
