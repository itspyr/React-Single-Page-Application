# PlanetDex

PlanetDex is a React single-page app for exploring real planets and exoplanets. You can search planets by name, browse them with filters, see them on an animated star map, compare two side by side, and save favorites to your profile. All planet data comes live from the [API Ninjas Planets API](https://api-ninjas.com/api/planets).

Built as a team project for Revature by:

| Member | GitHub | Main work |
| --- | --- | --- |
| Tyler Pyrzenski | [@itspyr](https://github.com/itspyr) | Routing and layout, Search page, autocomplete, Explore page (filters, paging, star map), planet service, test setup |
| Allison Blair | Allison Blair | Results list, planet detail page, planet visuals, favorites, API error messages |
| Rushil | [@Rushil54](https://github.com/Rushil54) | Login, registration and passcode reset, password hashing, protected routes, Compare page |
| Dwayne Campbell | DwayneRev | Profile page, account settings, password change, delete account, profile dropdown |

---

## Features

| User story | What PlanetDex does |
| --- | --- |
| US-01 Log in | Log in, create an account, or reset a passcode on `/login` |
| US-02 Log out | Logout in the profile menu ends the session |
| US-03 Stay logged in | The session is saved in `localStorage`, so a refresh keeps you signed in |
| US-04 No page reloads | React Router handles every page change in the browser |
| US-05 Protected pages | Every page except `/login` redirects to login when you're signed out |
| US-06 API data | All planet data is loaded live from API Ninjas |
| US-07 Loading indicator | Spinners and "Loading…" messages while requests are running |
| US-08 API errors | Clear messages for no connection, a bad API key, too many requests, or a server error, with a **Try again** button |
| US-09 Search | Autocomplete search by planet name on `/search` |
| US-10 Filter | Explore filters by min/max temperature, max distance, and min/max mass |
| US-11 Item details | Each planet has its own page with every stat the API provides |
| US-12 Clean layout | Card layouts, a consistent color palette, and a navigation bar |
| US-13 Form validation | Login, password, profile, search, and filter forms all check input before submitting |
| US-14 Responsive | Layouts adapt to phone, tablet, and desktop widths |
| US-15 Error messages | Every form and request shows a readable message when something goes wrong |

### Pages

- **Search** (`/search`, also `/`): starfield search page. Suggestions appear while you type.
  - 1 letter → names that **contain** it
  - 2+ letters → names that **start with** it
  - Enter → results list. Typing an exact planet name or picking a suggestion goes straight to that planet.
- **Results** (`/results?name=...`): matching planets as cards, with **Load more** for the next batch.
- **Planet** (`/planets/:name`): full stats, a generated description, and a favorite button. **Back** returns to whichever page you came from (search, results, Explore, or Compare).
- **Explore** (`/explore`): browse with 5 filters and Prev/Next paging. Switch between a **grid** and a **star map**:
  - Earth sits in the center
  - planets are placed by their real distance (log scale), colored by temperature, and sized by mass
  - planets slowly orbit, and hovering one pauses the map and shows its info
- **Compare** (`/compare?p1=...&p2=...`): two planets side by side with a classification (for example "Temperate Terrestrial") and a stat table. The pair is saved in the URL, so a comparison can be shared or revisited.
- **Profile** (`/profile`): edit name, username, and email; change password; manage favorites; delete account.

### How planets are drawn

The API has no images, so planets are drawn from their numbers:

| Color | Average surface temperature |
| --- | --- |
| Blue | under 150 K |
| Purple | 150–250 K |
| Sand | 250–400 K (Earth is about 288 K) |
| Red | 400–1000 K |
| White / pink | over 1000 K |
| Grey | unknown |

Bigger radius means a bigger planet. Heavy or large planets get a ring.

---

## Technologies

- **React 19** with function components and hooks
- **TypeScript**
- **Vite**: dev server and build
- **React Router 7**: client-side routing and protected routes
- **Axios**: API requests
- **Material UI**: icons and loading spinners
- **CSS3**: one stylesheet per page or component
- **Vitest** and **React Testing Library**: tests
- **ESLint**
- **Git and GitHub**: feature branches merged through pull requests

---

## Getting started

### Requirements

- [Node.js](https://nodejs.org/) (LTS version), which includes npm
- A free API key from [API Ninjas](https://api-ninjas.com/). After signing up, the key is in your account dashboard (it's also shown in the Live Demo box on the Planets API page while logged in).

### Setup

```bash
git clone https://github.com/itspyr/React-Single-Page-Application.git
cd React-Single-Page-Application
npm install
```

Create a file named `.env` in the project root (next to `package.json`). You can copy `.env.example`:

```
VITE_API_KEY=your_api_ninjas_key
```

- The variable must start with `VITE_`, or Vite won't expose it to the app.
- `.env` is in `.gitignore`, so your key is never committed. Each developer uses their own.
- Restart the dev server after creating or changing `.env`.

### Run

```bash
npm run dev
```

Open the `localhost` link it prints, create an account, and you're in.

### Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server with hot reload |
| `npm run build` | Type-check and build for production into `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | Run ESLint |
| `npm test` | Run all tests (watch mode, press `q` to quit) |

---

## Architecture

```
src/
├── main.tsx                 App entry: wraps the app in the router and auth provider
├── App.tsx                  Route list (public login route + protected routes inside the Layout)
├── pages/                   One component per page
│   ├── Login.tsx            Login, register, reset passcode
│   ├── Search.tsx           Starfield search page
│   ├── Results.tsx          Search results list + Load more
│   ├── PlanetDetail.tsx     One planet's full info
│   ├── Explore.tsx          Filters, paging, grid / star map toggle
│   ├── Compare.tsx          Two planets side by side
│   └── Profile.tsx          Account settings and favorites
├── components/              Reusable UI pieces
│   ├── Layout.tsx           Nav bar + profile dropdown, wraps every page
│   ├── ProtectedRoute.tsx   Sends signed-out users to /login
│   ├── SearchBar.tsx        Search box with autocomplete (used on Search, Results, Compare)
│   ├── ResultCard.tsx       Planet card on the results list
│   ├── PlanetCard.tsx       Planet card on Explore
│   ├── PlanetIcon.tsx       Draws a planet from its temperature, radius, and mass
│   ├── StarMap.tsx          Animated star map view
│   ├── FavoriteButton.tsx   Add / remove favorite
│   └── ...                  Compare table, profile forms, etc.
├── services/                Talking to the API and to storage
│   ├── planetService.ts     Every API Ninjas request
│   ├── apiErrors.ts         Turns request errors into readable messages
│   ├── authService.ts       Accounts, password hashing, sessions (localStorage)
│   └── favoritesService.ts  Favorites per user (localStorage)
├── context/ + hooks/        AuthContext, AuthProvider, and the useAuth() hook
├── utils/                   Plain helper functions
│   ├── planetFormat.ts      Search rules, descriptions, stat formatting, planet colors
│   └── navigation.ts        "Back to ___" links
├── types/                   TypeScript types (Planet, auth)
└── test/                    Test setup and component tests
```

### How the pieces fit together

- **Pages** decide what's on screen and hold page state with `useState` and `useEffect`.
- **Components** are reusable and get their data through props. For example, `SearchBar` is used on three pages and reports searches back to its page through the `onSearch` and `onSelectPlanet` props.
- **Services** are the only files that call the API or touch `localStorage`. Pages never call Axios directly.
- **Utils** are plain functions with no React, which makes them easy to test.

### State management

- **Auth state** (who's logged in) is shared app-wide through React Context (`AuthProvider` and the `useAuth()` hook).
- **API data, loading, and error state** live in each page with `useState`. Requests run in `useEffect` and are cancelled with an `AbortController` if the user leaves or changes the search, so an old response can't overwrite a newer one.
- **URL state:** the search text (`/results?name=`), the planet name (`/planets/:name`), and the Compare pair (`/compare?p1=&p2=`) live in the URL. Those pages survive a refresh and can be shared.
- **Persistent state** lives in `localStorage`: accounts (`planetdex_users`), the current session (`planetdex_session`), and favorites (`favoritePlanets`).

### Authentication

There's no backend, so authentication is simulated in the browser:

- Passcodes are **never stored as plain text**. Each one is combined with a random salt and hashed with SHA-256 (Web Crypto API) before it's saved.
- Logging in hashes what you typed with your stored salt and compares the two hashes.
- `ProtectedRoute` wraps every page except `/login` and redirects to `/login` when there's no session.

---

## API

**API Ninjas Planets:** [docs](https://api-ninjas.com/api/planets)

```
GET https://api.api-ninjas.com/v1/planets
Header: X-Api-Key: <your key>
```

### Parameters we use

| Parameter | Used for |
| --- | --- |
| `name` | Search and planet lookup. The API matches any name that **contains** the text. |
| `min_temperature`, `max_temperature` | Explore filters (Kelvin) |
| `max_distance_light_year` | Explore filter |
| `min_mass`, `max_mass` | Explore filters (Jupiter masses) |
| `min_distance_light_year` | Always sent as `0` on Explore, because the API requires at least one filter |
| `offset` | Paging: the API returns at most **30 results** per request |

### Response

An array of planets. Any field can be `null` when the API has no data, and the app shows "—" or "Unknown" in that case.

| Field | Meaning |
| --- | --- |
| `name` | Planet name |
| `mass` | Mass in Jupiter masses |
| `radius` | Radius in Jupiter radii |
| `period` | Orbital period in Earth days |
| `semi_major_axis` | Average distance from its star in AU |
| `temperature` | Average surface temperature in Kelvin |
| `distance_light_year` | Distance from Earth in light-years |
| `host_star_mass` | Star's mass in solar masses |
| `host_star_temperature` | Star's temperature in Kelvin |

### How the app uses it

- **Search and suggestions:** a `name` search, then filtered in the app (contains for 1 letter, starts with for 2+). Suggestions wait 300 ms after you stop typing, so the API isn't called on every keystroke.
- **Results Load more:** requests the next `offset`. "Starts with" can filter out a whole batch, so it checks up to 5 batches to find matches.
- **Planet page:** a `name` search, keeping only the exact name.
- **Explore grid:** 30 planets per page. **Star map:** 3 requests at once (90 planets).
- **Names with `+`** (for example "BD+20 2457 b"): the API errors on `+`, so the app sends the longest part of the name without it ("20 2457 b") and filters the results back down to the full name.

### About the data

The planets are real: mostly exoplanets orbiting other stars in our galaxy, plus the planets in our solar system. An exoplanet is named after its star plus a letter: "b" is the first planet found around that star, "c" the second, and so on. The star name usually comes from the telescope that found it (Kepler, WASP, TRAPPIST) or a star catalog (HD, Gliese, BD).

---

## Testing

```bash
npm test
```

**54 tests across 12 files**, written with Vitest and React Testing Library. API calls are mocked, so tests never hit the real API and don't need a key.

| Area | What's tested |
| --- | --- |
| Search rules | Contains vs. starts with, capital letters, exact matches |
| Search bar | Empty search shows an error and doesn't search; valid search goes through |
| Explore filters | Min > max shows an error and makes **no** API call; valid filters call the API with the right values |
| Planet service | Correct URL, filters, offset, and API key; names with `+` handled |
| Navigation | "Back to ___" labels |
| Auth | Register, login, wrong passcode, logout, session handling |
| Protected routes | Signed-out users are sent to `/login` |
| Profile | Password rules, personal info, delete account confirmation |
| Compare | Loading and showing two planets |

### Manual checks

| User story | Steps | Expected result |
| --- | --- | --- |
| US-01, US-03 | Register, log in, refresh the page | Still logged in |
| US-02, US-05 | Log out, then go to `/explore` | Sent to `/login` |
| US-07, US-09 | Type "kep" on Search | Suggestions appear; Enter shows a results list with a spinner first |
| US-11 | Click a result's arrow | Planet page with all stats; Back returns to the list |
| US-10, US-13 | On Explore, set min temp 500 and max temp 100, then Apply | Error message, list unchanged |
| US-08 | Remove the key from `.env` and restart, then search | Readable API key error with Try again |
| US-14 | Shrink the browser to phone width | Layouts stack to one column |

---

## Known limitations

- **Not real security.** Accounts, sessions, and favorites live in the browser's `localStorage`. They don't sync between browsers or devices, and anyone with access to the browser can clear or edit them. A real app would handle this on a server.
- **The API key is visible in the browser.** Since there's no backend, requests come straight from the browser, so the key can be seen in the Network tab. Fine for a free key in a class project; a real app would send requests through its own server.
- **30 results per request.** Search and Explore page through results 30 at a time, and the star map shows 90 at once, not every planet.
- **Missing data.** Many planets have no temperature, distance, or radius on record. These show as "—" / "Unknown", appear grey, and planets without a distance can't be placed on the star map.
- **No planet images.** The API doesn't provide any, so planets are drawn from their numbers.
- **Explore resets when you leave.** Filters and the current page aren't saved in the URL, so coming back to Explore starts fresh.
- **Free API plan limits.** Too many requests in a short time returns a "too many searches" message.
