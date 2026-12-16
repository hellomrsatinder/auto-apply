import "./domMatrixPolyfill";
import { PDFParse } from "pdf-parse";
import mammoth from "mammoth";

// Only PDF and .docx have a real parser wired up below - legacy binary
// .doc has no reliable pure-JS parser, so callers must treat a null
// return as "couldn't read this file" and tell the user to re-upload,
// never fall back to inventing CV content.
export async function extractResumeText(bytes: Uint8Array, filename: string): Promise<string | null> {
  const ext = filename.toLowerCase().split(".").pop();
  try {
    if (ext === "pdf") {
      const parser = new PDFParse({ data: bytes });
      const result = await parser.getText();
      await parser.destroy();
      return result.text.trim() || null;
    }
    if (ext === "docx") {
      const { value } = await mammoth.extractRawText({ buffer: Buffer.from(bytes) });
      return value.trim() || null;
    }
  } catch (err) {
    console.error("extractResumeText failed", filename, err);
    return null;
  }
  return null;
}
