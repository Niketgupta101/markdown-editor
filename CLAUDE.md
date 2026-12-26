# Code guidelines

- `frontend/`: Next.js, TanStack Query, CSS Modules
- `backend/`: NestJS, Prisma
- `docker compose up --build` starts everything. `README.md` explains the product

## How we write code

1. **Less code wins.** Before adding code, check if a library, the browser or existing code already does it.
2. **Build only what is needed now.** No options, layers or helpers for a future that may not come.
3. **Reads top to bottom.** The main function comes first and tells the story; its helpers follow below.
4. **Keep it inline if used once.** Extract only when it is reused or hides a detail the reader does not need.
5. **Exit early** instead of nesting conditions.
6. **Obvious beats clever.** If a line needs explaining, rewrite it before commenting on it.

## Comments

- Names explain **what**. Comments explain **why**, or label a step in a longer function.
- Short and lowercase. Use `// NOTE:` for a limit or a surprise.
- No comments that repeat the code, and no commented-out code.

## Naming

- Files: kebab-case with their role, such as `user.service.ts`, `use-search.hook.ts`, `date.util.ts`
- A file has the name of its main export
- Variables `camelCase`, components and types `PascalCase`, fixed values `UPPER_SNAKE_CASE`
- Full words that say exactly what they hold: `errorMessage`, not `error`. Avoid `data`, `info`, `item`
- Booleans read as questions: `isSaving`, `hasConflict`
- Times end in `At`, ids say what they belong to: `userId`, not `id`
- One name per thing everywhere: model, variable, folder and address

## TypeScript

- `type`, not `interface`. `T[]`, not `Array<T>`
- No `any`. Avoid `as`; fix the type instead
- Let types be inferred. Write them out at boundaries: API input, API output and shared functions
- Three or more parameters go in one object
- Arrow functions, and always a block after `if` and `for`. Only components are `export default function`
- Object types are written over several lines

## Backend

- One folder per model in `src/modules/`, with the same name and only its own files. General helpers go in `src/utils/`
- Controllers handle HTTP only. Services hold the logic
- Methods follow the order `create`, `findOne`, `findAll`, `update`, `remove`, then the others. Those used only inside their class start with `_` and come last
- Every `findAll` accepts `contains`, `orderBy`, `orderDirection`, `skip` and `take`, and answers with `items` and `total`
- Validate all input with DTOs
- Changes that belong together go in one transaction
- Throw Nest's built-in exceptions with a message the user can act on
- Never swallow an error: handle it, or log it with context and rethrow

## Frontend

- `src/app/<page>/`: a page with what only it uses, in `_components/` and `_hooks/`
- `src/components/`: pieces shared between pages. `src/services/` and `src/contexts/`: shared state. `src/utils/`: functions without state. `src/types/`: types that more than one file uses
- Every request goes through the data provider, with `useQuery` to load and `useMutation` to change
- Components show things, hooks hold behaviour
- Avoid `useEffect` when an event handler or a calculated value works. Always clean up listeners and timers
- Every request shows its loading, empty and error states
- Short callbacks use `it`: `users.filter((it) => it.isActive)`. References to elements end in `Ref`
- Colours, fonts, spacing and shadows always come from `src/styles/theme.css`

## Tests

- Test what would hurt if it broke. Every function in a `*.util.ts` has a test
- Test files sit beside the code as `*.spec.ts`, grouped by file and then by function
- Test names start with `should`, and each test creates its own data
