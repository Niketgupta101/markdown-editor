# Markdown and screenshot editor

People write documents in markdown, edit the screenshots inside them, and download them as PDFs.

- `frontend/`: Next.js, Tiptap
- `backend/`: NestJS, Prisma, SQLite
- Gotenberg (headless Chrome) turns HTML into PDFs
- `docker compose up` starts everything

## How we write code

1. **Less code wins.** Every line needs a reason to exist. Before adding code, check if a library, the browser or existing code already does it.
2. **Build only what is needed now.** No options, layers or helpers for a future that may not come.
3. **Reads top to bottom.** The main function comes first and tells the story; its helpers follow below.
4. **Keep it inline if used once.** Extract only when it is reused or hides a detail the reader does not need.
5. **Exit early** instead of nesting conditions.
6. **Obvious beats clever.** If a line needs explaining, rewrite it before commenting on it.

```ts
async createExport(documentId: string) {
  const document = await this.documentService.findOne(documentId);
  const pdfExport = await this._saveExport(document);

  this.queue.add(() => this.makePdf(pdfExport.id));

  return pdfExport;
}
```

## Comments

- Names explain **what**. Comments explain **why**, or label a step in a longer function.
- Short and lowercase. Use `// NOTE:` for a limit or a surprise.
- No comments that repeat the code, and no commented-out code.

```ts
// NOTE: memory depends on pixels, not file size, so check dimensions before decoding
if (width * height > MAX_IMAGE_PIXELS) throw new BadRequestException("Image is larger than 50 megapixels");
```

## Naming

- Files: kebab-case with their role, such as `export.service.ts`, `use-autosave.hook.ts`, `image.util.ts`
- Variables `camelCase`, components and types `PascalCase`, fixed values `UPPER_SNAKE_CASE`
- Names say exactly what they hold. Full words, no vague ones: `document` not `doc`, `errorMessage` not `error`; avoid `data`, `info`, `item`
- Booleans read as questions: `isSaving`, `hasConflict`
- Prisma models are singular `PascalCase`, fields `camelCase`. Times end in `At`, links to another model in `Id`
- Add a prefix only when the name is unclear without it: `DocumentVersion`, but `Image`
- One name per thing everywhere: model `ImageEdit`, variable `imageEdit`, folder `image-edit`
- Service methods used only inside their class start with `_`

## TypeScript

- `type`, not `interface`. `T[]`, not `Array<T>`
- No `any`. Avoid `as`; fix the type instead
- Let types be inferred. Write them out at boundaries: API input, API output and shared functions
- Three or more parameters go in one object

## Backend

- One folder per model in `src/modules/`, with the same name:
  - `document`: create, open, save and delete documents
  - `document-version`: older copies of a document, preview and restore
  - `image`: upload and serve original images
  - `image-edit`: crop and annotations on an image
  - `pdf-export`: export queue and PDF creation
- Controllers handle HTTP only. Services hold the logic
- Validate all input with DTOs
- Changes that belong together go in one transaction
- Throw Nest's built-in exceptions with a message the user can act on
- Never swallow an error: handle it, or log it with context and rethrow

## Frontend

- Server components by default. `"use client"` only for state, effects or browser APIs
- One folder per feature in `src/features/`: `document-list`, `document-editor`, `image-editor`, `version-history`, `pdf-export`
- `src/components/` only for pieces shared between features
- Components show things, hooks hold behaviour
- Avoid `useEffect` when an event handler or a calculated value works. Always clean up listeners and timers
- Every request shows its loading, empty and error states

## Rules that must stay true

- Uploaded images are never changed. Edits are saved as new `ImageEdit` records
- Shape and crop positions are in original image pixels, from the top-left corner
- Opening a document is not an edit: it must not trigger a save or a new version
- A save never silently overwrites newer work
- PDFs contain only the finished image, never the hidden pixels under a blur or outside a crop

## Tests

- Test what would hurt if it broke: markdown load and save, image positions, save conflicts, version rules, export queue
- Test files sit beside the code as `*.spec.ts`
- Skip tests that only repeat the code

## Commits

One small, working change each. The title says what was done, and the body says what changed in each part:

```
add pdf export with a queue of two at a time

backend/pdf-export: save each export and create its pdf with gotenberg
backend/prisma: add the PdfExport model
frontend/pdf-export: add the export button and download link
```
