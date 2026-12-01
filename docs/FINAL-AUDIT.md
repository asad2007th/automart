# AutoMart final audit

Audited on December 1, 2026. The local test server ran the production build against the isolated MongoDB database `automart_integration`. Hosted results refer to the [Vercel Preview redeployment](https://vercel.com/asad2007th/automart/4vypNkzzyAwEqg6MagDZ7r9zPYvs).

## Project inventory and responsibility

| Area | Assigned partner | Actual files and implementation | Evidence | Status |
|---|---|---|---|---|
| Database | 1 | `prisma/schema.prisma`, `prisma/seed.ts`, `prisma.config.ts`, `lib/prisma.ts`. Eight models, MongoDB ObjectIds, relationships, indexes and seed. | Schema validation, generation and production smoke reads and writes against local MongoDB. | PASS locally |
| Car and category APIs | 1 | `app/api/cars/`, `app/api/categories/`, `lib/catalog.ts`, `lib/car-management.ts`. Search, filters, sorting, pagination, and admin CRUD. | HTTP checks for result contents, status codes and CRUD. | PASS locally |
| Authentication | 2 | `auth.ts`, `app/account-actions.ts`, `app/api/auth/`, login and register pages. Bcrypt and eight-hour JWT sessions. | Registration, duplicate rejection, wrong-password feedback, sign-in and sign-out passed. | PASS locally |
| Authorization | 2 | `proxy.ts`, `lib/session.ts`, `lib/api.ts` and resource handlers. Route, role and ownership checks. | Anonymous redirect and 401, customer 403, cross-account 404, and valid admin actions. Expiry simulation was not run. | PASS for tested scenarios |
| Storefront | 3 | `app/page.tsx`, `app/cars/`, `components/CarBrowser.tsx`, shared navigation and cards. | Production reads real MongoDB. Chrome catalog, sorting/filter controls, pagination, invalid car 404 and responsive navigation verified as specified in TESTING.md. | PASS locally |
| Customer | 3 | Customer dashboard, favourites, enquiries, contact and seller pages/actions. | Favourites survived reload. HTTP tests confirmed form persistence and owner IDs. | PASS locally |
| Admin | 3 | `app/admin/`, `components/AdminForms.tsx`, enquiry and car APIs. | Admin Chrome CRUD, HTTP status update, and dashboard visibility of customer submissions. | PASS locally |
| Tests | Shared | `scripts/smoke.mjs`, `scripts/browser-smoke.mjs`, `TESTING.md`. | Fresh HTTP and Chrome suite exits 0. | PASS locally |
| Documentation | 3 | `README.md`, `TESTING.md`, `DEMO_NOTES.md`, deployment guide, ERD and report. | Reconciled with verified code and results. Older screenshots are identified as historical. | PASS |
| Hosting | Shared | Vercel Preview and Atlas Cluster0. | Ready build, sign-in page and successful database query during temporary access. | PARTIAL |

## Server Action inventory

See the [README API table](../README.md#api-reference) for the HTTP methods, permissions, input fields, and statuses.

| Action | Authorization | Validation and result |
|---|---|---|
| Register, login, logout | Register/login public; logout ends the current session | Email and bcrypt password constraints, duplicate email check and return-path validation. |
| Change favourite | Signed in, session owner | Car ID and boolean. Saves or removes only the caller’s favourite. |
| Submit car enquiry | Signed in, session owner | Valid car ID, bounded message and optional phone. Creates an enquiry for the caller. |
| Send contact message | Signed in | Bounded non-empty message. Saves a contact message owned by the caller. |
| Submit seller request | Signed in | Checks title, price, year and phone. Saves the request for admin review. |
| Save or delete car | ADMIN from the database | Valid car payload and category when applicable, or valid ID for deletion. |
| Update enquiry status | ADMIN from the database | Valid enquiry ID and status enum value. |

## Release dashboard

| Area | Status | Evidence and remaining work |
|---|---|---|
| Database, Prisma and car APIs | PASS locally | Fresh Prisma validation/generation and successful HTTP reads and writes. |
| Authentication and authorization | PASS locally | Local registration, credentials, roles, logout, missing sessions, and ownership checks. Hosted credentials and JWT expiry simulation remain unverified. |
| Customer, admin and frontend | PASS locally | HTTP and Chrome passed core feature paths. Hosted write tests remain unverified. |
| Responsive UI | PASS locally | Chrome at 375, 768 and 1280 px. |
| TypeScript, ESLint, production build | PASS | `npx.cmd tsc --noEmit`, `npm.cmd run lint`, `npm.cmd run build`. |
| README, report, testing documentation | PASS | Updated for the full-stack implementation and this verification. No separate course report template was found in the repository. |
| Atlas | PARTIAL | Hosted API response had `success: true` and zero cars with approved temporary access. The access entry was removed. A durable restricted network path and hosted seed are pending. |
| Vercel | PARTIAL | Build Ready, sign-in page rendered, and Atlas query succeeded during the test. Preview requires Vercel sign-in. Stable database-backed browsing is pending. Production promotion was outside scope. |
| GitHub | PASS for branch | Remote `fullstack-development` at `7a8adfb`, remote `main` at `0ecf6d8`. New documentation is local. Pull request status could not be verified because GitHub rate-limited the query. |
| Submission ZIP | PASS | Verified archive of source, report, ERD and tests. Private env files, dependencies and generated build outputs excluded. |
| Demo video and portal | PENDING | Full-stack sequence prepared. Recording and submission receipt unavailable. |

## Attribution

Git author names across local refs were Asad Ali (14 commits), mateenawan111 (5), and Muhammad-Usman-Cy (3) at audit time. The 11 commits in `main..fullstack-development` were authored as Asad Ali. The three-account push workflow identifies the account used for transport and does not change commit authorship.
