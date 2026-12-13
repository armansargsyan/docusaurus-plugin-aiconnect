// Splits a section's text into pieces small enough for a search result, at line breaks where it can, so a
// long section does not crowd every other result out of the model's context. A code fence cut in two is closed
// at the end of one piece and opened again at the start of the next, so each piece reads as valid Markdown.

/** Below this a piece could not hold a closing and an opening fence plus any text. */
export const MIN_SPLIT_LENGTH = 32;

/** A line that opens or closes a fence: three or more backticks, then an info string when it opens. */
const FENCE_LINE = /^(`{3,})(.*)$/;

export function splitText(text: string, maxLength: number): string[] {
  if (maxLength < MIN_SPLIT_LENGTH) {
    throw new RangeError(`splitText needs a limit of at least ${String(MIN_SPLIT_LENGTH)} characters`);
  }
  if (text.trim() === '') {
    return [];
  }
  if (text.length <= maxLength) {
    return [text];
  }
  const splitter = new Splitter(maxLength);
  for (const line of text.split('\n')) {
    splitter.add(line);
  }
  return splitter.finish();
}

class Splitter {
  private readonly pieces: string[] = [];
  private lines: string[] = [];
  private length = 0;
  /** The fence the current line is inside of, or null outside code. */
  private fence: string | null = null;

  constructor(private readonly maxLength: number) {}

  add(line: string): void {
    // Each part must fit with a closing fence after it and a reopening fence before it, at worst.
    const reserve = 2 * ((this.fence?.length ?? 3) + 1);
    const parts = hardSplit(line, Math.max(1, this.maxLength - reserve));
    parts.forEach((part, position) => {
      const closing = this.fence === null ? 0 : this.fence.length + 1;
      if (this.lines.length > 0 && this.length + 1 + part.length + closing > this.maxLength) {
        this.flush();
      }
      this.push(part);
      this.trackFence(part);
      // The parts of one cut line end their piece: joined to the next part, they would gain a line break.
      if (position < parts.length - 1) {
        this.flush();
      }
    });
  }

  finish(): string[] {
    this.fence = null;
    this.flush();
    return this.pieces;
  }

  private push(line: string): void {
    this.length += (this.lines.length > 0 ? 1 : 0) + line.length;
    this.lines.push(line);
  }

  private trackFence(line: string): void {
    const match = FENCE_LINE.exec(line.trimStart());
    if (!match?.[1]) {
      return;
    }
    if (this.fence === null) {
      this.fence = match[1];
    } else if (match[1].length >= this.fence.length && match[2]?.trim() === '') {
      this.fence = null;
    }
  }

  private flush(): void {
    const body = this.lines.join('\n').trim();
    if (body !== '' && body !== this.fence) {
      this.pieces.push(this.fence === null ? body : `${body}\n${this.fence}`);
    }
    this.lines = [];
    this.length = 0;
    if (this.fence !== null) {
      this.push(this.fence);
    }
  }
}

/** A single line longer than the limit, such as a minified snippet, is cut at the limit. */
function hardSplit(line: string, maxLength: number): string[] {
  const parts: string[] = [];
  for (let start = 0; start < line.length; start += maxLength) {
    parts.push(line.slice(start, start + maxLength));
  }
  return parts.length > 0 ? parts : [''];
}
