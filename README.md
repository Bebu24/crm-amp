# CRM-AMP

A small internal CRM that collects contact requests from three company websites and shows them in one place.

## What it does

- Lists every request, newest first, with date, site and contact details.
- Filters by site and exports to CSV.
- Requires a username and password for every route, including the API.

## How it works

Each website has a function that validates its form and writes to a shared Cloudflare D1 database. This app reads that database. The interface is a static Next.js export; the API and the login run as Cloudflare Pages Functions.

- Queries use bound parameters.
- Credentials are compared in constant time.
- Responses are not cached and the site is not indexed.
- CSV cells that start with a formula character are escaped, so a form entry cannot run as a formula in Excel.

| File | Purpose |
| --- | --- |
| `functions/_middleware.js` | Login |
| `functions/api/leads.js` | List and CSV export |
| `schema.sql` | Database table |
| `src/app/page.tsx` | Interface |

## Set up

1. Create a D1 database and run `schema.sql` in it.
2. In Cloudflare Pages, bind it as `CRM_DB`.
3. Set `CRM_USUARIO` and `CRM_CONTRASENA`.
4. Build with `npm run build`. The output folder is `out`.

`npm run dev` starts the interface only. The API needs Pages Functions and the database.

## Stack

Next.js, React, TypeScript, Tailwind CSS, Cloudflare Pages, D1.
