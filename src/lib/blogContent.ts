// Posts are stored as plain text with a light, markdown-like convention so
// we can render real headings (for the "In this guide" TOC), callouts and
// lists without pulling in a markdown dependency: "## " starts a heading,
// "> " starts a callout box, "- " starts a bullet list, blank lines
// separate paragraphs. Inline **bold** and [text](url) are also supported.

export type BlogBlock =
  | { type: "h2"; id: string; text: string }
  | { type: "p"; text: string }
  | { type: "callout"; text: string }
  | { type: "ul"; items: string[] }
  | { type: "checklist"; items: string[] };

export function slugify(text: string) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function parseBlogContent(content: string): BlogBlock[] {
  const lines = content.replace(/\r\n/g, "\n").split("\n");
  const blocks: BlogBlock[] = [];
  let paragraphLines: string[] = [];
  let listItems: string[] = [];
  let checklistItems: string[] = [];

  function flushParagraph() {
    if (paragraphLines.length > 0) {
      blocks.push({ type: "p", text: paragraphLines.join(" ") });
      paragraphLines = [];
    }
  }
  function flushList() {
    if (listItems.length > 0) {
      blocks.push({ type: "ul", items: listItems });
      listItems = [];
    }
  }
  function flushChecklist() {
    if (checklistItems.length > 0) {
      blocks.push({ type: "checklist", items: checklistItems });
      checklistItems = [];
    }
  }

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (line === "") {
      flushParagraph();
      flushList();
      flushChecklist();
      continue;
    }
    if (line.startsWith("## ")) {
      flushParagraph();
      flushList();
      flushChecklist();
      const text = line.slice(3).trim();
      blocks.push({ type: "h2", id: slugify(text), text });
      continue;
    }
    if (line.startsWith("> ")) {
      flushParagraph();
      flushList();
      flushChecklist();
      blocks.push({ type: "callout", text: line.slice(2).trim() });
      continue;
    }
    if (line.startsWith("- [ ] ")) {
      flushParagraph();
      flushList();
      checklistItems.push(line.slice(6).trim());
      continue;
    }
    if (line.startsWith("- ")) {
      flushParagraph();
      flushChecklist();
      listItems.push(line.slice(2).trim());
      continue;
    }
    flushList();
    flushChecklist();
    paragraphLines.push(line);
  }
  flushParagraph();
  flushList();
  flushChecklist();

  return blocks;
}

export function headingsOf(blocks: BlogBlock[]) {
  return blocks.filter((b): b is Extract<BlogBlock, { type: "h2" }> => b.type === "h2");
}
