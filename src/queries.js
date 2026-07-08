// Data-access layer for the demo admission service.
//
// Every function declares the exact table + columns it reads/writes, both as a
// SQL string (greppable, and what a real service would run) and by picking those
// columns out of the in-memory store. If a monitored column is renamed, dropped,
// or retyped upstream, the matching function below is what breaks — which is
// exactly what the impact analysis flags via schema-deps.json.

import { all, insert, TABLE } from "./db.js";

// GET /applications/:prn — full application record.
// SELECT prn, uid, name, feesStatus, academic_year, email, mobile, applicationStatus
//   FROM master_admission_users WHERE prn = ?
export function getApplicationByPrn(prn) {
  const row = all().find((r) => r.prn === prn);
  if (!row) return null;
  const { uid, name, feesStatus, academic_year, email, mobile, applicationStatus } = row;
  return { prn: row.prn, uid, name, feesStatus, academic_year, email, mobile, applicationStatus };
}

// GET /applications?academic_year= — list for a given intake year.
// SELECT prn, name, academic_year, applicationStatus
//   FROM master_admission_users WHERE academic_year = ?
export function listApplicationsByYear(academic_year) {
  return all()
    .filter((r) => r.academic_year === academic_year)
    .map(({ prn, name, academic_year, applicationStatus }) => ({ prn, name, academic_year, applicationStatus }));
}

// GET /applications/:prn/fees — fee status only (single high-impact column: feesStatus).
// SELECT prn, feesStatus, amount FROM master_admission_users WHERE prn = ?
export function getFeeStatus(prn) {
  const row = all().find((r) => r.prn === prn);
  if (!row) return null;
  const { feesStatus, amount } = row;
  return { prn: row.prn, feesStatus, amount };
}

// POST /applications — create a new application.
// INSERT INTO master_admission_users
//   (prn, uid, name, email, mobile, academic_year, feesStatus, applicationStatus) VALUES (...)
export function createApplication(body) {
  const row = {
    prn: body.prn,
    uid: body.uid,
    name: body.name,
    email: body.email,
    mobile: body.mobile,
    academic_year: body.academic_year,
    feesStatus: body.feesStatus ?? "PENDING",
    applicationStatus: body.applicationStatus ?? "SUBMITTED",
  };
  return insert(row);
}

export { TABLE };
