# Markdown and screenshot editor

Write documents in markdown, edit the screenshots inside them, and download them as PDFs.

## Run

1. Start [Docker Desktop](https://docs.docker.com/get-docker/). Nothing else is needed.
2. In this folder, run:

   ```bash
   docker compose up --build
   ```

3. Open http://localhost:3000. Three sample documents are already there.

The first start takes a few minutes. Ports 3000 and 3030 must be free.

Stop with `Ctrl+C`. Your documents are kept; `docker compose down -v` deletes them.

## Try it

- **Write:** type `/` for blocks, or markdown such as `## `. Paste or drop an image anywhere.
- **Edit a screenshot:** click it to draw, add text, blur or crop. Click a shape to change it. `⌘Z` undoes text and image changes alike.
- **Go back:** **History** shows older versions and restores them.
- **Export PDF:** the file downloads when it is ready, and you can keep editing meanwhile.

## How it works

Next.js and Tiptap in the browser, NestJS with Prisma and SQLite behind it, and Gotenberg (Chromium) for the PDFs.

- **Saving:** half a second after typing stops. Unsaved work is also kept in the browser. If a document was changed in two places, the user decides which version stays.
- **Images:** the uploaded file never changes. Each edit is stored separately, and the markdown points to it, so undo and old versions work for images too.
- **PDFs:** made in a queue, two at a time, which continues after a restart. What is blurred or cropped away is never in the file.

## Develop

Needs Node 24. Run each line in its own terminal:

```bash
docker compose up gotenberg
cd backend && npm install && npm run dev
cd frontend && npm install && npm run dev
```

Run the tests with `npm test` in `backend` or `frontend`. The API is described at http://localhost:3000/api/openapi.
