// Data-access layer for the demo admission service.
//
// Every function declares the exact table + columns it reads/writes, both as a
// SQL string (greppable, and what a real service would run) and by picking those
// columns out of the in-memory store. If a monitored column is renamed, dropped,
// or retyped upstream, the matching function below is what breaks — which is
// exactly what the impact analysis flags via schema-deps.json.

import { all, insert, TABLE } from "./db.js";

// GET /applications/:prn — full application record.
// SELECT prn, uid, name, fee_status, academicYear, email, mobile, applicationStatus
//   FROM master_admission_users WHERE prn = ?
export function getApplicationByPrn(prn) {
  const row = all().find((r) => r.prn === prn);
  if (!row) return null;
  const { uid, name, fee_status, academicYear, email, mobile, applicationStatus } = row;
  return { prn: row.prn, uid, name, fee_status, academicYear, email, mobile, applicationStatus };
}

// GET /applications?academicYear= — list for a given intake year.
// SELECT prn, name, academicYear, applicationStatus
//   FROM master_admission_users WHERE academicYear = ?
export function listApplicationsByYear(academicYear) {
  return all()
    .filter((r) => r.academicYear === academicYear)
    .map(({ prn, name, academicYear, applicationStatus }) => ({ prn, name, academicYear, applicationStatus }));
}

// GET /applications/:prn/fees — fee status only (single high-impact column: fee_status).
// SELECT prn, fee_status, amount FROM master_admission_users WHERE prn = ?
export function getFeeStatus(prn) {
  const row = all().find((r) => r.prn === prn);
  if (!row) return null;
  const { fee_status, amount } = row;
  return { prn: row.prn, fee_status, amount };
}

// POST /applications — create a new application.
// INSERT INTO master_admission_users
//   (prn, uid, name, email, mobile, academicYear, fee_status, applicationStatus) VALUES (...)
export function createApplication(body) {
  const row = {
    prn: body.prn,
    uid: body.uid,
    name: body.name,
    email: body.email,
    mobile: body.mobile,
    academicYear: body.academicYear,
    fee_status: body.fee_status ?? "PENDING",
    applicationStatus: body.applicationStatus ?? "SUBMITTED",
  };
  return insert(row);
}

export { TABLE };
