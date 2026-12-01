# AutoMart full-stack verification

All write tests used a separate local MongoDB database named `automart_integration`. The default application database was used for the initial read-only count check and for applying the two new collections and indexes.

## Run the checks

From the project root, with the MongoDB replica set running, build the app and check the code.

```powershell
npx.cmd prisma validate
npx.cmd prisma generate
npm.cmd run build
npx.cmd tsc --noEmit
npm.cmd run lint
```

In a dedicated PowerShell window, create the test collections, run the seed twice, and start the production server on a test port.

```powershell
$env:DATABASE_URL = 'mongodb://127.0.0.1:27017/automart_integration?replicaSet=rs0'
npx.cmd prisma db push --skip-generate
npx.cmd prisma db seed
npx.cmd prisma db seed
$env:AUTH_URL = 'http://127.0.0.1:3218'
npm.cmd run start -- --hostname 127.0.0.1 --port 3218
```

In a second PowerShell window, supply the local seed passwords and run the HTTP suite. The suite creates test accounts and enquiries only in the isolated database.

```powershell
$env:AUTOMART_TEST_ADMIN_PASSWORD = Read-Host 'Local test admin password' -MaskInput
$env:AUTOMART_TEST_USER_PASSWORD = Read-Host 'Local test user password' -MaskInput
node scripts/smoke.mjs
```

To repeat the Chrome checks, install Playwright Core in a temporary directory. The script uses the standard Chrome installation path on Windows. Set `CHROME_PATH` if Chrome is installed elsewhere.

```powershell
$autoMartBrowserTools = Join-Path ([System.IO.Path]::GetTempPath()) ('automart-browser-' + [guid]::NewGuid())
npm.cmd install --prefix $autoMartBrowserTools playwright-core --no-save
node scripts/browser-smoke.mjs (Join-Path $autoMartBrowserTools 'node_modules/playwright-core')
```

## Audit rerun on December 1, 2026

Node.js 24.18.0, Next.js 16.4.6 with Webpack, Prisma Client 6.19.0, Windows PowerShell, local MongoDB replica set and Chrome. The isolated production server used `automart_integration`.

| Check | Result | Evidence |
|---|---|---|
| Prisma validate and generate | PASS | Schema valid and Prisma Client 6.19.0 generated |
| TypeScript and ESLint | PASS | Both commands completed before the build |
| Production build | PASS | Compilation, TypeScript and static page generation completed |
| HTTP smoke suite | PASS | Car and category data, both roles, duplicate registration, CRUD, ownership, enquiries, and form persistence |
| Chrome smoke suite | PASS | Desktop catalog and 404, login and logout, favourite persistence, admin CRUD, responsive navigation at 375 and 768 px |
| Expired session | NOT RUN | Missing session and sign-out are covered; JWT expiry was not simulated |

## Observed results

| Check | Expected | Observed |
|---|---|---|
| Prisma validate, generate, TypeScript, lint | Exit 0 | Passed |
| Build with an unreachable MongoDB URI | Build succeeds and database pages render on request | Passed with Webpack. Next.js reported the storefront and protected routes as dynamic. |
| Database sync and seed | Create collections and indexes, with 20 seeded cars and no duplicates | Sync passed. The repeat seed inserted zero cars. Prisma confirmed 20 cars, four categories, and one seeded admin. |
| Password hash | Stored value is bcrypt and matches the local seed password | Verified with bcrypt comparison. No hash was emitted. |
| Catalog | Listing, page 2, Toyota search, petrol filter, price filter and ascending sort | All returned 200 and payload assertions passed. Page 2 had ten different cars. |
| Invalid and missing cars | Invalid IDs return 400 from API. Missing records return 404. | API assertions passed. Chrome also confirmed that an invalid detail URL returned a real document 404. |
| Registration | Invalid and duplicate registrations show errors, valid registration redirects, input cannot set role | Invalid and duplicate forms returned HTML with feedback. Valid registration returned 303. New session was USER even when form data included a requested ADMIN role. |
| Sessions and route guards | Wrong password rejected. Valid credentials establish roles. Guest callback and logout work. | Both seed roles authenticated, wrong password showed feedback, guest was sent to login with callback, and signed-out dashboard redirected. |
| Car permissions and CRUD | Guest 401, USER 403, ADMIN creates/updates/deletes | Observed 401 and 403. Admin POST 201, PATCH 200, DELETE 200. Invalid price returned 400. Chrome verified admin forms too. |
| Favourites | Add twice without duplication. Another account cannot affect the saved record. Reload preserves it. | Exactly one record after two saves. Removal by a separate account left it saved. Chrome verified reload and removal. |
| Car enquiries | Invalid message 400, own record 200, other user's record 404, admin-only status update | Passed. Created record belonged to the session user and selected car. Admin updated status to CONTACTED. |
| Customer forms | Seller request, general contact, and car enquiry persist and appear in Admin | Passed with native form submissions. Invalid phone feedback appeared. |
| Desktop and responsive UI | Pagination, category filters, navigation, and no horizontal overflow on smaller screens | Chrome confirmed desktop behavior at 1280 px and navigation without horizontal overflow at 375 and 768 px. No uncaught JavaScript errors in the tested flows. |
| Listing photos | Distinct photo URLs for all 20 local demo listings and an illustrative label on the detail page | PASS. The running Desktop app returned HTTP 200 for the catalogue and detail page. The catalogue contained 20 distinct stock-photo URLs and the detail page displayed the illustrative label. |
| Dependency audit | Review advisories and apply compatible fixes | The critical ESLint transitive `cross-spawn` advisory cleared after the 7.1.0 patch. Four high-severity entries remain in the Prisma 6 tooling dependency chain. npm offers a major Prisma upgrade. |
| Hosted preview | Atlas connection, Vercel build and authenticated requests | Preview build was Ready and the sign-in form loaded. With temporary Atlas access, the hosted cars API returned success and zero cars. The temporary rule was removed. Durable hosted browsing and authentication remain blocked. |
