# demo-admission-service

A small Express service that pretends to be a real consumer of the admissions
table `master_admission_users`. It exists so the **DDL change → impact analysis →
human-in-the-loop approval** pipeline has a concrete codebase to reason about:
when a column on that table is renamed, dropped, or retyped upstream, the impact
analyzer uses this service's `schema-deps.json` to report exactly which endpoints
would break.

## Run
```bash
cd demo-admission-service
npm install
PORT=4000 npm start
```

## Endpoints
| Method | Path                          | Columns used (on `master_admission_users`)                                   |
|--------|-------------------------------|------------------------------------------------------------------------------|
| GET    | `/applications/:prn`          | prn, uid, name, feesStatus, academicYear, email, mobile, applicationStatus   |
| GET    | `/applications?academicYear=` | prn, name, academicYear, applicationStatus                                   |
| GET    | `/applications/:prn/fees`     | prn, feesStatus, amount                                                      |
| POST   | `/applications`               | prn, uid, name, email, mobile, academicYear, feesStatus, applicationStatus   |

Try:
```bash
curl localhost:4000/applications/PRN2026001
curl localhost:4000/applications/PRN2026002/fees
curl "localhost:4000/applications?academicYear=2026-27"
```

## Dependency manifest
`schema-deps.json` is the authoritative declaration of which table + columns each
endpoint depends on. The impact layer in the DDL Node app reads this file to build
its service↔table↔column map. Column names are also kept greppable in
`src/queries.js` (SQL strings + destructuring) as a secondary signal.

Data is seeded from `seed/admissions.json` (in-memory; no database required).
