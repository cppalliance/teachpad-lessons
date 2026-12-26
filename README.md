# TeachPad lessons

Start with [The Secret Life of Tracks](lessons/secret-life-of-tracks/README.md). Follow a hare through fresh snow, compare impressions in wet sand and decide whether a groove in the mud belongs to a snake.

## Play a lesson

Download a `.teachpad` file from the [lesson catalog](https://github.com/cppalliance/teachpad-lessons/releases/tag/catalog) and open it with [TeachPad](https://github.com/cppalliance/teachpad). Each file is a self-contained ZIP archive. Leave it zipped.

## Build and preview

Use Node.js 24 or later. From the root of this repository run

```sh
npm ci
npm run build
npm test
npm run test:browser
```

To open the complete local catalog on Windows, run this from the same folder after `npm run build`. Use the full path to TeachPad if it’s outside your PATH.

```powershell
teachpad.exe --lessons dist
```

Open `target/lessons/secret-life-of-tracks/web/index.html` directly in a browser for offline play. The browser test uses Chrome, Edge or Chromium. Set `CHROME_PATH` if yours is installed in a different location.

The build creates a preview for each lesson under `target/lessons/`. The files for publication go into `dist/`. Read `dist/manifest.json` to find the current archive and cover for each lesson. Changing a file changes its download name.

## Add a lesson

Create a folder under `lessons/` using letters, digits, dots, underscores or hyphens. Begin with the [example lesson manifest](lessons/secret-life-of-tracks/manifest.json) and give the lesson its own stable ID. The title, summary, author, estimated minutes and level appear on its catalog card. Pick a type style of `serif`, `sans` or `mono` and a six-digit accent color such as `#123f3c`. Choose a JPEG cover from the lesson.

- Put the learning map in `plan.json` and optional tutor instructions in `tutor/`.
- Use the [review and page context contract](design/tracks/player-contract.md#review-and-page-context) to let reviewers inspect every page and give the tutor the current question without its answer.
- Put the website in `web/`. An optional `lesson.ts` entry point bundles into `web/lesson.js` for the player. Keep TypeScript, tests and authoring notes outside the public folders.
- For a curated photo collection, add `catalog.json` with a key for each approved `web/images/<key>.jpg`. The build includes only those images in that folder. Keep the archive and its expanded contents within 64 MiB each.
- Run the commands above. The tests check the published metadata, archive digest, packaged cover and lesson behavior. The [field guide production notes](design/tracks/README.md) show how the first lesson was researched and checked.

## Publish

The [catalog workflow](.github/workflows/catalog.yml) runs after pushes to `master` and can also be started from the Actions tab. It builds and tests before publishing to one release named `catalog`.

The [catalog manifest](https://github.com/cppalliance/teachpad-lessons/releases/download/catalog/manifest.json) contains a `lessons` array. Resolve each `cover` and `archive` filename against that manifest’s download directory. Each card records the archive’s `bytes`, `sha1` and `sha256` plus the JPEG’s `coverSha256`. The hashes are lowercase hexadecimal. Verify each file with its SHA-256 before using it.

`updatedAt` is the UTC timestamp of the last commit touching the files used to build that lesson. Local edits and source downloads without Git history use the latest input file modification time. You can rebuild or republish the same checkout without resetting all the lesson dates.

The workflow uploads new content by hash first and replaces the manifest last. Previous assets stay available for readers with a cached catalog. If publication fails, check the workflow log and rerun the job. It reuses uploaded assets and attempts to restore the previous manifest if replacement fails.
