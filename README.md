# Markdown and screenshot editor

Write documents in markdown, edit the screenshots inside them, and download them as PDFs.

## Start

Needs [Docker](https://docs.docker.com/get-docker/).

```bash
docker compose up --build
```

Open http://localhost:3000. The first start takes a few minutes to download and build.

Documents and images are kept between restarts. To delete everything, run `docker compose down -v`.

## Develop

Needs Node 24. Run each part in its own terminal, for instant reload:

```bash
docker compose up gotenberg
cd backend && npm install && npm run dev
cd frontend && npm install && npm run dev
```
