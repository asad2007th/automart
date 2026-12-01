# Deploy AutoMart to Vercel

## Configure Atlas

1. Open the Atlas project and select the target MongoDB cluster. In **Database & Network Access**, create or verify a dedicated user with `readWrite` on the target app database. Use a separate database and credentials for Preview if it holds test data.
2. Temporarily add your workstation's public IP to Atlas's IP Access List for setup. For Vercel runtime access, allowlist its static egress IPs if your plan supports them. Vercel's default outbound IPs can change. An Atlas `0.0.0.0/0` entry makes the database reachable from any internet address, so avoid it unless you have accepted that exposure. [Atlas IP access list](https://www.mongodb.com/docs/atlas/security/ip-access-list/) · [Vercel egress](https://vercel.com/academy/optimize-your-vercel-account/backend-egress)
3. Choose **Connect → Drivers** and use the Atlas SRV URI. Add the database path (for example `/automart_db`) before the query string and keep the Atlas-provided options. Percent-encode password characters that are reserved in URLs. Atlas handles replica set discovery.
4. In a private shell session set `DATABASE_URL` to the Atlas URI. Run `npx.cmd prisma db push` and check that the intended database is shown. If the Preview database needs test data, privately set unique `SEED_ADMIN_PASSWORD` and `SEED_USER_PASSWORD` before running `npx.cmd prisma db seed`. Public production should use separately managed administrator credentials.

## Configure Vercel

1. Import or open the GitHub repository in the Vercel project. Select Next.js, the repository root, and Node.js 24. The build command in `package.json` generates Prisma Client and builds with Webpack.
2. Under **Settings → Environment Variables**, add `DATABASE_URL` and an independently generated `AUTH_SECRET` for Preview. Scope Preview to `fullstack-development` if needed. Configure separate Production values only when that deployment is approved.
3. Deploy or redeploy after saving the environment variables. Check the build logs and confirm the deployment is Ready.
4. Open the preview. Verify that `/api/cars` returns 200 and the expected records. Check login, role redirects, favourites, and customer/admin writes on the Preview database. Test the final URL in a private browser window. [Vercel environment settings](https://vercel.com/docs/environment-variables/managing-environment-variables)

## Troubleshoot Preview

- A missing `DATABASE_URL` or Auth.js `MissingSecret` means the deployment did not receive its Preview variables. Add them to the right project and redeploy the commit from `fullstack-development`. A generic redeploy prompt can default to `main`. Verify the branch in the redeploy dialog.
- A MongoDB server-selection timeout with TLS alerts can occur when the Atlas IP access list excludes the Vercel runtime. An allowlisted workstation verifies local access only. Keep a restricted runtime network path for a durable deployment.
- The old public frontend at `automart-one.vercel.app` runs separately from the protected full-stack Preview.

## Demo walkthrough

1. Introduce the marketplace and explain the actual contribution split.
2. Register, try a wrong password, sign in, and sign out. Open a protected URL while signed out and show the callback.
3. Browse and filter cars. Save a favourite, reload, and send an enquiry.
4. Show a USER being redirected from Admin and a protected API returning 401 when signed out. Use separate test users to show that an enquiry ID cannot reveal another user's record.
5. As an administrator, create, edit, and delete a disposable listing and update an enquiry status.
6. Explain the ERD, shared Prisma reads, a Route Handler, a Server Action, and both layers of authorization. Show one test user's hashed password in MongoDB Compass or Atlas Data Explorer without exposing environment variables.
7. Record the required 12–15 minute full-stack demo. The assignment specifies participation by all three members, so confirm any solo-demo exception with course staff.
