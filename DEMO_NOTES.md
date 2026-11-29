# AutoMart demo notes

## What we checked

- Opened Home, Cars, Car details, Favourites, About, Contact, and Sell Car at 375, 768, and 1280 px.
- Searched by model and city, combined make/year/price filters, and tried all sort orders.
- Saved a favourite, reloaded the page, removed it, and reloaded again.
- Tried invalid and valid inputs in both forms and opened Contact from a car detail page.
- Opened an invalid car URL and checked the custom 404 page and HTTP status.

## Bugs and fixes

| What happened | What changed |
| --- | --- |
| Chrome’s own validation blocked the app’s email and price messages. | The forms now run their React checks on submit and show the messages in the page. |
| The seller form accepted a phone number made only of dashes. | It ignores spaces and dashes and checks for 10 to 15 digits. |
| The custom 404 page appeared with HTTP 200 when the root loading UI could stream first. | Loading UI now belongs to Favourites, so the car route can return HTTP 404. |
| Saved favourites assumed that every stored JSON value was a list of IDs. | The provider now checks the shape of saved data and falls back to an empty list if needed. |
| A car’s contact link opened an empty message. | Contact uses the selected ID to start the message with the car’s year, make and model. |

## Files changed

- `app/cars/[id]/page.tsx` and `app/contact/page.tsx` connect a car listing to its enquiry.
- `app/favourites/loading.tsx` is the relocated loading screen. `app/favourites/page.tsx` passes the catalogue into the saved list.
- `components/CarBrowser.tsx` adds year and maximum-price filters and trims search input.
- `components/ContactForm.tsx` and `components/SellCarForm.tsx` show the app’s validation messages.
- `components/FavoritesProvider.tsx`, `components/FavoritesList.tsx` and `components/CarCard.tsx` handle saved IDs and show the heart’s state.
- `app/layout.tsx`, `components/Navbar.tsx`, `components/Footer.tsx` and `components/SectionTitle.tsx` use typed component props in the shared layout and headings.
- `README.md`, `TESTING.md`, `DEMO_NOTES.md`, and `screenshots/` document setup, testing, and the demo.

## Five likely questions

1. **How does a car detail route work?** Next.js passes the path ID to `app/cars/[id]/page.tsx`. The page finds that ID in `data/cars.ts` and calls `notFound()` if it is missing.
2. **Why does the browser need `use client`?** `CarBrowser` keeps the search, filters and sort order in React state and updates them when the user changes a control.
3. **Where is `CarCard` reused?** Home uses it for featured cars, Cars uses it for search results, and Favourites uses it for the saved list. Each gives it a typed `Car` through props.
4. **Why do favourites survive a reload?** `FavoritesProvider` shares favourite IDs through React Context and restores them from this browser’s `localStorage` after mounting.
5. **What happens when a form is submitted?** React checks the controlled values. It displays errors for invalid values and clears the fields and shows a demo confirmation after a valid submit.

## Recording order

Allow 8–12 minutes. All three members should speak about their own work.

1. Introduce the group, topic and individual contributions.
2. Demo every page, the filters, forms, saved cars, invalid ID and mobile menu.
3. Walk through the App Router, typed props, Client Components and state. Each member explains their own changes.
4. End with one problem the team solved.
