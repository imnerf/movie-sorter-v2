# Movie Sorter

A clean, client-side movie ranking experience. Visitors choose between two films at a time while an interactive merge sort builds their final list.

## Updating the movie pool

Nerf’s Movie List lives in `app/data/movies.ts`; the Movies sorter lives in
`app/data/popular-movies.ts`.

Each entry needs a title, release year, and TMDB poster URL. Nerf’s Movie List generates the ID from the title. The Movies sorter reuses those records and uses explicit IDs for its extra movies.

```ts
{ name: "Movie Title", year: 2026, img: "https://image.tmdb.org/t/p/w500/poster-path.jpg", opts: {} },
```

Add or remove entries in `personalMovieSeeds`, then update `dataVersion` on the personal sorter page. Move a removed film to `catalogOnlyMovieSeeds` when another game or the poster wall still uses it. Changing the version prevents an older saved sort from being loaded against a different pool.

The Television pool and its `dataVersion` live in `app/data/television.ts`.
Screen Test uses the edition selected by `activeEdition` in
`app/screen-test/questions.ts`. Change the edition ID when releasing a new set
so returning players can take the new quiz in the same browser.

## Local development

```bash
pnpm dev
```

## Publishing

Pushes to `main` automatically deploy the canonical site at
`https://screenranking.com` through Cloudflare. GitHub Pages remains available
as a backup and prefixes its static assets with `/movie-sorter-v2`.

To publish the current checkout to `https://staging.screenranking.com`, sign
in to Cloudflare with `pnpm exec wrangler login`, then run
`pnpm run deploy:staging`. This builds and deploys the separate
`screenranking-staging` Worker, including the sample results at `/lab`.
The staging Worker has no production database binding.

The Watch next recommendations use JustWatch availability through TMDB.
Add the TMDB API Read Access Token to each Worker as a secret named
`TMDB_READ_ACCESS_TOKEN`. Recommendations link to JustWatch when provider data
is unavailable or on the static GitHub Pages backup.

## Features

- Head-to-head merge sorting
- Individual and two-at-once “Haven’t seen” removal
- Unique final ranks with a separate unseen list
- Undo and automatic local progress saving
- Keyboard and touch controls
- Copyable final ranking
- Story-sized Top 20 share cards and full-list image exports
- Responsive layout
- Anonymous completed-sort analytics on Cloudflare D1

## Analytics

Completed sorts send one anonymous summary to the site's Cloudflare Worker.
The database stores the effective battle choices after undos and the final
ranking, but no name, email address, account, cookie, or IP address. Duplicate
submissions from the same completed run are ignored.

The D1 schema and migration live in `db/schema.ts` and `drizzle/`. Ready-made
queries for completed-sort counts, battle wins, win percentage, average final
rank, first-place finishes, and top-ten finishes live in
`analytics/queries.sql`.

Movie data and poster artwork are provided by TMDB. This product uses the TMDB API but is not endorsed or certified by TMDB.
