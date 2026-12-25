const CODE_BLOCK = /^```[\s\S]*?^```/gm;
const HEADING = /^#{1,6} +(.+)$/m;

export const getFirstHeadingOfMarkdown = (markdown: string) => {
  // NOTE: a comment inside a code block, such as "# install", looks like a heading
  const heading = markdown.replace(CODE_BLOCK, "").match(HEADING)?.[1];

  return heading?.replace(/[*`]/g, "").trim();
};

/** The first plain text, without formatting. Headings, lists, quotes, tables and images are skipped. */
export const getFirstParagraphOfMarkdown = (markdown: string) => {
  const paragraph = markdown
    .replace(CODE_BLOCK, "")
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .find((block) => /^[^#>|!`\-+<]/.test(block) && !/^(\*\*[^*]+:\*\*|\*\s|\d+[.)]\s)/.test(block));

  return (
    paragraph
      ?.replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1")
      .replace(/\\([^\w\s])/g, "$1")
      .replace(/[*`]/g, "")
      .slice(0, 200) ?? null
  );
};

export const getFirstImageUrlOfMarkdown = (markdown: string) => {
  return markdown.match(/!\[[^\]]*\]\((\/api\/image-edits\/[\w-]+\/image)/)?.[1] ?? null;
};
