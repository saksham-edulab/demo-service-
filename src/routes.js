import { Router } from "express";
import {
  getApplicationByPrn,
  listApplicationsByYear,
  getFeeStatus,
  createApplication,
} from "./queries.js";

const router = Router();

// GET /applications?academicYear=2026-27   (list) — must precede /:prn
router.get("/applications", (req, res) => {
  const { academicYear } = req.query;
  if (!academicYear) return res.status(400).json({ error: "academicYear query param required" });
  res.json(listApplicationsByYear(academicYear));
});

// GET /applications/:prn — full record
router.get("/applications/:prn", (req, res) => {
  const row = getApplicationByPrn(req.params.prn);
  if (!row) return res.status(404).json({ error: "not found" });
  res.json(row);
});

// GET /applications/:prn/fees — fee status only
router.get("/applications/:prn/fees", (req, res) => {
  const row = getFeeStatus(req.params.prn);
  if (!row) return res.status(404).json({ error: "not found" });
  res.json(row);
});

// POST /applications — create
router.post("/applications", (req, res) => {
  if (!req.body?.prn) return res.status(400).json({ error: "prn required" });
  res.status(201).json(createApplication(req.body));
});

export default router;
