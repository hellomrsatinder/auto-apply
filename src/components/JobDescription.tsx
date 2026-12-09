// Scraped/entered descriptions are plain text (HTML already stripped
// upstream in the scraper). This turns that text into paragraphs,
// bullet lists and section headings instead of one unbroken block -
// all via plain React children, never dangerouslySetInnerHTML, so
// there's nothing here that needs sanitizing.

const SECTION_HEADING = new RegExp(
  "\\b(responsibilities|requirements|qualifications|what you.?ll do|what you.?ll bring|" +
    "what we.?re looking for|about (?:the|this) role|about (?:us|the company|the team)|" +
    "who you are|nice to haves?|benefits|perks|how to apply|what you.?ll need)\\s*:?",
  "i",
);

const BULLET_LINE = /^\s*[-•*]\s+/;

function toBlocks(text: string): string[] {
  const normalized = text.includes("\n")
    ? text
    : // Legacy rows scraped before structure was preserved come back as one
      // flat paragraph - insert a break before each recognizable section
      // label so they at least get some visual hierarchy.
      text.replace(new RegExp(SECTION_HEADING.source, "gi"), (match, _p1, offset) =>
        offset === 0 ? match : `\n\n${match}`,
      );
  return normalized
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean);
}

function Block({ block }: { block: string }) {
  const lines = block.split("\n").map((l) => l.trim()).filter(Boolean);

  if (lines.every((l) => BULLET_LINE.test(l))) {
    return (
      <ul>
        {lines.map((l, i) => (
          <li key={i}>{l.replace(BULLET_LINE, "")}</li>
        ))}
      </ul>
    );
  }

  const [firstLine, ...rest] = lines;
  const headingMatch = firstLine?.match(SECTION_HEADING);
  // A heading only if the matched phrase basically *is* the whole line
  // (give or take a trailing colon/period) - not just its first word,
  // which is what tells "About Us" apart from "Benefits include...".
  const isWholeLine = !!headingMatch && headingMatch.index === 0 && headingMatch[0].length >= firstLine.length - 1;
  if (headingMatch && isWholeLine && firstLine.length <= 60) {
    const afterHeading = firstLine.slice(headingMatch[0].length).trim();
    const bodyLines = afterHeading ? [afterHeading, ...rest] : rest;
    return (
      <>
        <h3>{headingMatch[0].replace(/:$/, "")}</h3>
        {bodyLines.length > 0 && (
          <p>
            {bodyLines.map((l, i) => (
              <span key={i}>
                {i > 0 && <br />}
                {l}
              </span>
            ))}
          </p>
        )}
      </>
    );
  }

  return (
    <p>
      {lines.map((l, i) => (
        <span key={i}>
          {i > 0 && <br />}
          {l}
        </span>
      ))}
    </p>
  );
}

export default function JobDescription({ text }: { text: string }) {
  const blocks = toBlocks(text);
  return (
    <>
      {blocks.map((block, i) => (
        <Block key={i} block={block} />
      ))}
    </>
  );
}
