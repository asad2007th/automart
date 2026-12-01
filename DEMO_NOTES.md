# AutoMart full-stack demo · G07
Target length 13 minutes. Record in 720p or higher and export to MP4.

Before recording
- Start AutoMart with npm.cmd run dev, or open the verified Vercel Preview.
- Prepare a disposable customer and admin session in separate browser profiles.
- Open docs/erd.png, prisma/schema.prisma, app/api/cars/route.ts, auth.ts, proxy.ts, and app/enquiry-actions.ts.
- Close environment files and password managers. Sign in away from the recording if credentials could appear.
- Follow the course requirement that all three group members speak, unless course staff approves a different format. Describe the work each person actually performed.

00:00–01:00 | Introduction
Show the home page. Introduce G07 and explain the marketplace and USER and ADMIN roles.

01:00–03:30 | Accounts and protected routes
Open /dashboard while logged out. Show the callback in the login URL. Register a disposable account, demonstrate a wrong password, then sign in and land on the dashboard.

03:30–06:30 | Customer and admin workflows
Filter and paginate the catalogue, open a detail page, save a favourite, and reload to show persistence. Send an enquiry and show it on the customer dashboard. Submit a general contact message and a seller request, then show both in Admin. Switch to admin. Create a disposable listing, edit it, update the enquiry status, then delete the disposable listing.

06:30–08:30 | Authorization
Try /admin as a customer and show the redirect. From an unauthenticated API client request GET /api/favourites and show HTTP 401. With two test users, request one user's enquiry by ID from the other account and show HTTP 404.

08:30–12:00 | Code walkthrough
Show the MongoDB relationships in the ERD. Explain the Prisma client, how /api/cars validates filters and paginates, how submitEnquiry saves records tied to the session user, and how Auth.js and proxy.ts handle authentication and route guards.

12:00–13:00 | Database and close
Show the test collections in MongoDB Compass or Atlas Data Explorer. Show a test account's bcrypt hash without exposing a password or connection string. Close with the branch, tests, and the verified deployment URL if available.

Submission checklist
- Source ZIP named Project_G07_24i-2072_24i-2119_24i-2126.zip
- Full-stack MP4, or the course-approved Drive link. Verify link playback in a private window.
- GitHub repository and fullstack-development branch
- Preview URL if verified
- Submit to the CS4032 course portal and check for a submission receipt.
