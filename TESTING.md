# AutoMart testing

## Environment

- Windows and Chrome against the local development and production servers, using mock data. Screenshots are from `npm run start`.
- Viewports of 375 px, 768 px, and 1280 px.
- `npm run lint` passed. The production build passed with Node.js 24 LTS. On this Windows machine the Turbopack CSS worker exited during the build on Node.js 26.

## Route checks

Each route below opened at all three widths, had a visible shared navbar and footer, and fit without page-level horizontal scrolling. The seven valid routes also had a page title and description.

| Route | Check | Result |
| --- | --- | --- |
| `/` | Hero, featured cars, and working mobile menu | Pass |
| `/cars` | All 15 sample cars before filtering | Pass |
| `/cars/1` | Toyota Corolla Altis details and enquiry link | Pass |
| `/favourites` | Empty and saved list states | Pass |
| `/about` | About page content | Pass |
| `/contact` | Contact form opens | Pass |
| `/sell-car` | Sell Car form opens | Pass |
| `/cars/not-a-car` | Custom page not found message and HTTP 404 | Pass after fix |

## Interaction checks

| Test | What I tried | Result |
| --- | --- | --- |
| Search | Enter `CoRoLLa` with extra spaces, then search for `Islamabad`. | Pass. Search returns the model or city, ignoring case and outer spaces. |
| Filters | Select Toyota, 2022 and a maximum of PKR 80 lac. | Pass. Two matching cars remain. |
| No results | Search for `no-such-car`, then click Clear filters. | Pass. The empty message appears and clearing restores 15 cars and newest-first sorting. |
| Sort | Check the year order and both price orders. | Pass. Newest, lowest price and highest price match the selected order. |
| Favourites | Save the Corolla, open Favourites, reload, remove it, and reload again. | Pass. Saving and removing persist across reloads. |
| Favourites recovery | Put `null` in the browser’s saved favourites and reload. | Pass after fix. The empty state loads and a new favourite can be saved. |
| Car enquiry | Click Contact about this car on the Corolla page. | Pass. The form starts with the correct model in the message. |
| Contact validation | Leave name and message blank and enter a malformed email. | Pass after fix. Three inline messages appear. |
| Contact success | Enter a valid name, email and message. | Pass. The confirmation appears and the fields clear. |
| Sell Car validation | Submit a blank name, negative price, year 1970 and dashes-only phone on separate attempts. | Pass after fix. The relevant message appears on each attempt. |
| Sell Car success | Enter valid car details and `0300-1234567`. | Pass. The confirmation appears and the fields clear. |

The listings use illustrative sample photos.

## Screenshots

- [Mobile navigation at 375 px](screenshots/mobile-navigation-375.png)
- [Tablet listing at 768 px](screenshots/tablet-listing-768.png)
- [Combined filters on desktop at 1280 px](screenshots/desktop-combined-filters-1280.png)
- [Favourites after reload](screenshots/favourites-after-reload.png)
- [Contact validation](screenshots/contact-validation.png)
- [Sell Car validation](screenshots/sell-car-validation.png)
- [Invalid car ID and custom 404](screenshots/invalid-car-404.png)
