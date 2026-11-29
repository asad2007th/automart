# Deploy AutoMart to Vercel

Deploy the branch that contains both partners’ changes. AutoMart uses mock data and needs no environment variables.

1. On the project you plan to deploy, use Node.js 24 and run `npm install`, `npm run lint`, and `npm run build`.
2. Sign in to [Vercel](https://vercel.com/) with GitHub. From the dashboard, choose **Add New → Project** and import `asad2007th/automart`. If you cannot see the repo, ask the owner to grant the Vercel GitHub app access to it.
3. Select **Next.js** as the framework preset and **`./`** as the root directory. Leave the install, build, and output overrides off. Vercel can use the npm lockfile and the standard Next.js build. The `engines.node` setting selects Node.js 24.x.
4. Click **Deploy**. In the project's **Deployments** tab, open a deployment for the commit that has both partners’ changes. Confirm the status is **Ready** and run the checklist below. A deployment from a review branch usually gets a preview URL.
5. After the team approves the integrated version, confirm that Vercel has deployed it to the production URL. If the team uses a branch other than its current production branch, select the approved branch under **Settings → Environments → Production** or have the project owner promote its verified deployment. Add the live link to the README for the bonus and test it in a private browser window.

[Vercel Git deployments](https://vercel.com/docs/git) · [Build settings](https://vercel.com/docs/builds/configure-a-build) · [Node.js versions](https://vercel.com/docs/functions/runtimes/node-js/node-js-versions)

## Live-site checklist

- [ ] Open Home, Cars, a car detail, Favourites, About, Contact, and Sell Car.
- [ ] Check the navbar and footer links at 375, 768, and 1280 px. On mobile, open the menu and follow a link.
- [ ] Confirm all 15 car photos and the hero load. The listings use illustrative sample photos.
- [ ] Search by model and city, combine the make/year/price filters, and check the three sort orders.
- [ ] Save a favourite, reload the page, and remove it from Favourites.
- [ ] Open an enquiry from a car detail. Test one invalid and one valid submission on both forms.
- [ ] Visit `/cars/not-a-car`. Confirm the custom page appears and the document request returns HTTP 404.
- [ ] Open the production link while signed out and confirm it shows the reviewed version.

## Partner 3 checks

- Shared gutters, mobile menu spacing, and footer padding were updated with CSS.
- Form fields use a consistent minimum height and the secondary action has readable contrast on the dark hero.
- Chrome checked the shared navigation at all three widths. The home hero, all 15 listing photos, and each detail photo loaded.

## Course submission

- Confirm the group number, all three roll numbers, and the contribution table in `README.md`.
- The leader names the submission archive `A3_G<group no>_<roll1>_<roll2>_<roll3>.zip` and excludes dependencies, Git history, and build folders.
- Record an 8–12 minute video with all three members speaking. Name it `A3_G<group no>_Video.mp4`. If you submit a video link, add it to the README and test playback while signed out.
