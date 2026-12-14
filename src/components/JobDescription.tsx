// Scraped/entered descriptions are plain text (HTML already stripped
// upstream in the scraper). This turns that text into paragraphs,
// bullet lists and section headings instead of one unbroken block -
// all via plain React children, never dangerouslySetInnerHTML, so
// there's nothing here that needs sanitizing.

import type { ReactElement } from "react";

const SECTION_HEADING = new RegExp(
  "\\b(responsibilities|requirements|qualifications|what you.?ll do|what you.?ll bring|" +
    "what we.?re looking for|about (?:the|this) role|about (?:us|the company|the team)|" +
    "who you are|nice to haves?|benefits|perks|how to apply|what you.?ll need)\\s*:?",
  "i",
);

const BULLET_LINE = /^\s*[-•*]\s+/;

// Scraped descriptions sometimes say "email your resume to
// jobs@company.com" right in the body text - this turns any email
// address in a rendered line into a real mailto: link instead of
// leaving it as inert text. Built from plain string slices + <a> tags
// (no dangerouslySetInnerHTML), consistent with the rest of this file.
const EMAIL_REGEX = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;

function linkifyEmails(line: string, keyPrefix: string | number) {
  const parts: (string | ReactElement)[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let i = 0;
  EMAIL_REGEX.lastIndex = 0;
  while ((match = EMAIL_REGEX.exec(line))) {
    if (match.index > lastIndex) parts.push(line.slice(lastIndex, match.index));
    parts.push(
      <a key={`${keyPrefix}-email-${i++}`} href={`mailto:${match[0]}`} className="text-accent hover:underline">
        {match[0]}
      </a>,
    );
    lastIndex = match.index + match[0].length;
  }
  if (lastIndex < line.length) parts.push(line.slice(lastIndex));
  return parts;
}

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
          <li key={i}>{linkifyEmails(l.replace(BULLET_LINE, ""), i)}</li>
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
                {linkifyEmails(l, i)}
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
          {linkifyEmails(l, i)}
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
