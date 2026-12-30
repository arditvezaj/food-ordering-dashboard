# QuickBite Dashboard

The web dashboard where a restaurant runs its orders and menu. Built with
React 18 and Tailwind CSS, on top of the API in `food-ordering-backend`.

## What you can do with it

| Page         | Purpose                                                                                     |
| ------------ | ------------------------------------------------------------------------------------------- |
| Overview     | Revenue, orders, best sellers and busy hours for the last 7, 30 or 90 days                  |
| Kitchen      | Live board of open orders with a sound for new ones; move orders forward or cancel them     |
| New order    | Take an order at the counter, by phone or for a table                                       |
| Orders       | Search the history, see details, print receipts, mark orders as paid                        |
| Menu         | Categories and dishes, photos, options such as size and extras, sold-out switch             |
| Promotions   | Special offers, discount codes and announcements to customers                               |
| Reviews      | Answer or hide customer reviews                                                             |
| Customers    | Order history and points; give someone a staff role or block them                           |
| Tables       | Tables and the QR codes that guests scan to order                                           |
| Settings     | Opening hours, delivery fees, tax, points and pausing new orders                            |

It works on phones and tablets, and has a light and a dark theme. Staff can
work with orders and mark dishes as sold out. Only admins see revenue, answer
reviews and change the menu, promotions, customers, tables and settings.

## Run it locally

Start the API first (see the README of `food-ordering-backend`), then:

```bash
npm install
npm start
```

Open <http://localhost:3000>. With the API's demo data, sign in as
`admin@quickbite.test` or `staff@quickbite.test`, password `quickbite123`.
Customer accounts can't sign in here.

The dashboard looks for the API at `http://localhost:4040`. To use another
address, copy `.env.example` to `.env`, change `REACT_APP_API_URL` and restart.

## Build for production

```bash
REACT_APP_API_URL=https://api.example.com npm run build
```

In PowerShell, set the variable first:
`$env:REACT_APP_API_URL = "https://api.example.com"`.

The address becomes part of the build, so build again if it changes. Upload the
`build/` folder to any static host, and configure the host to answer unknown
paths with `index.html`. Add the dashboard's address to `CORS_ORIGINS` in the
API.

## Code

| Folder in `src/` | Contents                                                             |
| ---------------- | -------------------------------------------------------------------- |
| `pages`          | One file per page                                                    |
| `features`       | Forms and drawers, such as the dish editor and order details         |
| `layout`         | Navigation, new order sound                                          |
| `ui`             | Buttons, fields, dialogs, toasts and charts                          |
| `lib`            | API client, session, data hooks, formatting                          |

- `useApi(path)` loads data and `useSave()` changes it, both in
  `src/lib/hooks.js`. They use TanStack Query for caching.
- Colors are CSS variables in `src/index.css`, one set per theme, and Tailwind
  classes such as `bg-surface` and `text-muted` refer to them.
- New orders arrive by asking the API every 5 seconds, so no extra server is
  needed.
- Table QR codes contain `quickbite://table/<id>`. The customer app opens these
  links, so change the format in both projects or in neither.
