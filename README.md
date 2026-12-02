# AutoMart — Used Car Marketplace

AutoMart is the CS4032 full-stack extension of the used car marketplace from Assignment 3. Visitors can browse, search, filter, and compare vehicles. Customers can save cars, send enquiries, and submit a car for review. Administrators manage listings and review incoming submissions.

FAST National University, Islamabad · CS4032 · BCY-5A

**Group G07 · Topic 7 – Used Car Marketplace**

## Team and contributions

| Member | Roll number | Contribution |
|---|---|---|
| Asad Ali | 24i-2072 | Original marketplace implementation and all full-stack work across database, authentication, APIs, customer and admin features, testing, and documentation |
| M. Usman | 24i-2119 | Original frontend testing, validation checks, screenshots, and documentation |
| M. Mateen | 24i-2126 | Original responsive design improvements, deployment, UI review, and presentation preparation |

## Objectives and stack

AutoMart aims to make used-car discovery easier, preserve customer requests across sessions, and enforce role and ownership rules for marketplace operations. It uses Next.js 16.4.6, React 19.3.0, TypeScript, Tailwind CSS 4, MongoDB, Prisma 6.19.0, Auth.js, bcryptjs, Node.js 24, and Vercel.

| Assigned area | Scope | Responsibility evidence |
|---|---|---|
| Partner 1 | Database and backend | Prisma schema and seed, shared client, car and category APIs |
| Partner 2 | Authentication and security | Credentials sign-in, bcrypt, session and role checks, Proxy |
| Partner 3 | Storefront, customer and admin features, and documentation | UI, dashboards, Server Actions, smoke scripts and guides |

The work division describes assigned responsibility. The contribution table above records actual participation.

| Location | Purpose |
|---|---|
| `app/`, `app/api/` | Pages, route handlers and Server Actions |
| `components/` | Forms, car cards, browsing controls and navigation |
| `lib/`, `auth.ts`, `proxy.ts` | Prisma access, input validation, sessions and route protection |
| `prisma/` | Schema and demo seed |
| `docs/`, `screenshots/`, `scripts/` | Report, ERD, historical screenshots and runnable tests |

## Run locally

Use Node.js 24, PowerShell, and MongoDB Community with a single-node replica set. Prisma uses MongoDB transactions for operations that require a replica set.

1. Install MongoDB Community and MongoDB Shell. In the MongoDB server configuration, enable the `rs0` replica set under `replication.replSetName` and bind the local instance to loopback. Restart the MongoDB service after changing the configuration. For a new replica set, run `rs.initiate({_id: "rs0", members: [{_id: 0, host: "localhost:27017"}]})` in `mongosh` once. Check that `rs.status()` shows a primary.
2. Install packages, copy the environment template, and set a random session secret.

   ```powershell
   npm.cmd install
   if (-not (Test-Path -LiteralPath .env)) {
       Copy-Item -LiteralPath .env.example -Destination .env
   }
   node -e "console.log(require('node:crypto').randomBytes(32).toString('base64'))"
   notepad.exe .env
   ```

3. Sync indexes and seed local demo data. For MongoDB, `npx.cmd prisma db push` is the equivalent of the checklist's `npx prisma migrate dev` step. Prisma Migrate does not support MongoDB.

   ```powershell
   npx.cmd prisma validate
   npx.cmd prisma db push
   npx.cmd prisma db seed
   npm.cmd run dev
   ```

4. Open the **Local** URL printed by Next.js, usually [http://localhost:3000](http://localhost:3000).

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | MongoDB URI with the application database name and local replica-set option where applicable |
| `AUTH_SECRET` | Random secret for Auth.js sessions |
| `AUTH_URL` | Optional explicit origin. Set it when testing a local production server if Auth.js cannot infer the host. |
| `SEED_ADMIN_PASSWORD`, `SEED_USER_PASSWORD` | Optional locally. Hosted seeding requires distinct values of at least 16 characters and at most 72 UTF-8 bytes. |

```powershell
npm.cmd run lint
npm.cmd run build
npx.cmd tsc --noEmit
npm.cmd run start
```

`build` generates Prisma Client before Next.js compiles the app using Webpack. Database-backed pages render on request.

### Start the project again on Windows

Check that the local MongoDB service is running with `Get-Service -Name MongoDB`. For the submitted project extracted to the Desktop folder shown below, run:

```powershell
Set-Location -LiteralPath 'C:\Users\Hp\Desktop\Project_G07_24i-2072_24i-2119_24i-2126' -ErrorAction Stop
npm.cmd run dev
```

Use your own extracted folder path if it differs. Keep this PowerShell window open and use the **Local** URL printed by Next.js.

## Local demo logins and dashboards

These are the default **localhost-only** test credentials created by the seed.

| Role | Email | Password | Dashboard |
|---|---|---|---|
| Customer (`USER`) | `user@automart.com` | `User@12345` | `/dashboard` |
| Administrator (`ADMIN`) | `admin@automart.com` | `Admin@12345` | `/admin` |

If you supplied custom seed passwords or already had these accounts, use the passwords set for that database. The seed preserves existing passwords.

- **Customer dashboard** shows your own car enquiries and links to your saved cars.
- **Admin dashboard** lets administrators manage listings, see all customer enquiries, view contact messages and seller requests, and update enquiry statuses.

### Verify that a contact message was saved

Sign in locally and submit a message using the general **Contact** page. Open a second PowerShell window and connect to the local database:

```powershell
mongosh "mongodb://127.0.0.1:27017/automart_db?replicaSet=rs0"
```

At the `mongosh` prompt, run:

```javascript
db.ContactMessage.find({}, { message: 1, createdAt: 1 })
  .sort({ createdAt: -1 })
  .limit(1)
  .toArray()
```

The newest record shows the saved message and timestamp. It also appears under **Admin → Contact messages**. A message submitted from a car's detail page is a car enquiry and appears under **My enquiries** for the customer.

## Pages and permissions

| Access | Pages |
|---|---|
| Public | `/`, `/cars`, `/cars/[id]`, `/about`, `/contact`, `/login`, `/register` |
| Signed in | `/dashboard`, `/favourites`, `/sell-car`, contact and car enquiry form submissions |
| ADMIN | `/admin`, `/admin/cars/new`, `/admin/cars/[id]` |

## API reference

Successful resource requests return JSON. Reads and updates return `{ success: true, data }` unless otherwise noted. API errors return `{ error }`. Common status codes are 400 for invalid data, 401 for missing sessions, 403 for insufficient permissions, 404 for missing or inaccessible resources, and 500 for server errors.

| Method | Path | Access | Request | Success |
|---|---|---|---|---|
| GET | `/api/cars` | Public | Optional `q`, `make`, `model`, `minPrice`, `maxPrice`, `minYear`, `maxYear`, `transmission`, `fuelType`, `status`, `categoryId`, `page`, `limit`, `sortBy`, `sortOrder` | 200, cars and pagination |
| GET | `/api/cars/[id]` | Public | Car ObjectId | 200, car and category |
| POST | `/api/cars` | ADMIN | Car JSON | 201, new car |
| PATCH | `/api/cars/[id]` | ADMIN | Changed fields from car JSON | 200, updated car |
| DELETE | `/api/cars/[id]` | ADMIN | Car ObjectId | 200, success flag. Related records may cause 409. |
| GET | `/api/categories` | Public | None | 200, categories |
| GET | `/api/favourites` | Signed in | None | 200, current user's saved car IDs |
| PUT | `/api/favourites/[id]` | Signed in | Car ObjectId | 200, success flag |
| DELETE | `/api/favourites/[id]` | Signed in | Car ObjectId | 200, success flag |
| GET | `/api/enquiries` | Signed in | None | 200, own enquiries for USER and all enquiries for ADMIN |
| POST | `/api/enquiries` | Signed in | `carId`, `message`, optional `contactPhone` | 201, new enquiry |
| GET | `/api/enquiries/[id]` | Owner or ADMIN | Enquiry ObjectId | 200, enquiry |
| PATCH | `/api/enquiries/[id]` | ADMIN | `status` of PENDING, CONTACTED, COMPLETED, or CANCELLED | 200, updated enquiry |
| GET, POST | `/api/auth/[...nextauth]` | Auth.js | Credentials and CSRF fields on sign-in; session cookie for session lookup | Auth.js session JSON or auth redirect |

Car JSON requires `title`, `make`, `model`, `year`, `price`, `mileage`, `transmission`, `fuelType`, and `description`. Optional fields are `location`, `status`, `categoryId`, `imageUrl` (Unsplash HTTPS), and `isFeatured`. Allowed sort fields are `createdAt`, `price`, `year`, `mileage`, and `title`.

## Architecture and database

- Server Components query the shared Prisma client in `lib/prisma.ts`. Client Components handle interactive filters, pagination, favourite buttons, and form feedback.
- Auth.js Credentials verifies bcrypt hashes and issues a session. `proxy.ts` handles navigation redirects. Protected handlers and actions also check the current database user and enforce role or ownership.
- Server Actions handle account registration, car enquiries, favourites, listing administration, and contact and seller submissions.
- The [database ERD](docs/erd.png) shows the model relationships. `Favorite` joins users and cars with a unique `(userId, carId)` pair. Reviews are modeled for future use.

The eight MongoDB models are `User`, `Car`, `Category`, `Favorite`, `Enquiry`, `Review`, `ContactMessage`, and `SellerRequest`. A category may contain many cars. Favourites, enquiries, and reviews link users and cars. Contact messages and seller requests belong to users. `Review` is modeled for future work. Production pages obtain car records from Prisma. The legacy `data/cars.ts` file supplies a TypeScript type to components.

## Screenshots and limitations

The 20 seeded demo cars use distinct stock photos labelled **Illustrative photo** on the cards and detail pages. A listing's own image takes priority. Listings without an image or a matching demo photo display **No listing photo**. Existing demo records pick up these photos without a database reset or reseed.

The [screenshots folder](screenshots/) preserves the original frontend checks at mobile, tablet, and desktop widths. For current full-stack behavior, use the browser smoke script and the [demo notes](DEMO_NOTES.md). Marketplace features do not include payments, automated seller approval, or a public review UI.

## Verification and deployment

- [Automated test plan and results](TESTING.md)
- [Final project report](docs/AutoMart-Final-Report.pdf)
- [Final project audit](docs/FINAL-AUDIT.md)
- [Atlas and Vercel instructions](docs/DEPLOYMENT.md)
- [GitHub repository](https://github.com/asad2007th/automart)
- [Original frontend deployment](https://automart-one.vercel.app/)
- [Full-stack AutoMart on Vercel (Preview)](https://automart-git-fullstack-development-asad2007th.vercel.app/)
- [Original frontend demo video](https://youtu.be/u9UcyoJ9iUc)

The full-stack Vercel Preview builds from `fullstack-development`. The hosted `/api/cars` endpoint was verified to return 20 car listings from MongoDB Atlas. The full-stack demo video is pending. The final ZIP name for G07 is `Project_G07_24i-2072_24i-2119_24i-2126.zip`. Exclude dependencies, build outputs, Git internals, and private environment files.

## AI tools used

OpenAI Codex assisted with implementation, debugging, test scripts, verification, and documentation. The contribution table records team members' actual work.
