# CodeNotes frontend (plain React)

Vite + React + React Router frontend for the CodeNotes MVP. Converted from the Next.js App Router starter.

## Setup
1. Copy `.env.example` to `.env.local`.
2. Set `VITE_API_URL` to your NestJS API base URL.
3. `npm install`
4. `npm run dev`  (build with `npm run build`, preview with `npm run preview`)

## What changed from the Next.js version
- `next/link` → `react-router-dom` `Link` (`href` → `to`)
- `useRouter` / `useParams` / `usePathname` → `useNavigate` / `useParams` / `useLocation`
- File-based routing → explicit routes in `src/App.jsx`; route-group layouts → a layout route using `<Outlet />`
- `redirect()` → `<Navigate />`
- `NEXT_PUBLIC_API_URL` → `VITE_API_URL` (read via `import.meta.env`)
- `metadata` → `index.html`
- TypeScript types removed (plain JSX)

## API assumptions
- `POST /auth/login` and `POST /auth/register` return `{ accessToken, user? }`.
- `GET /auth/me` returns the current user.
- `GET /workspaces`, `POST /workspaces` (`{ name, description? }`), `POST /workspaces/join` (`{ code }`), `GET /workspaces/:id`
- `GET /workspaces/:id/notes`, `POST /workspaces/:id/notes` (`{ title }`)
- `GET /notes/:id`, `PATCH /notes/:id` (`{ title }`)

## Notes
- The note editor is a basic textarea (not collaborative yet). Next step: CodeMirror 6 + Yjs + Hocuspocus.
- The Bearer token is stored in localStorage. Consider short-lived tokens and a refresh strategy before production.
- When deploying, configure your host to serve `index.html` for all routes (SPA fallback), otherwise refreshing on `/dashboard` will 404.
