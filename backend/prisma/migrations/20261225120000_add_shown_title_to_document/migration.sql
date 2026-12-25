-- AlterTable
-- NOTE: "NOCASE" is added by hand, prisma has no option for it. without it "api" would be sorted after "Zoom"
ALTER TABLE "Document" ADD COLUMN "shownTitle" TEXT NOT NULL DEFAULT 'Untitled' COLLATE NOCASE;

-- existing documents get their title, or the heading they start with
UPDATE "Document" SET "shownTitle" = COALESCE(
  "title",
  CASE WHEN "markdown" LIKE '# %' THEN TRIM(REPLACE(REPLACE(
    SUBSTR("markdown", 3, INSTR("markdown" || CHAR(10), CHAR(10)) - 3), '*', ''), '`', '')) END,
  'Untitled'
);
