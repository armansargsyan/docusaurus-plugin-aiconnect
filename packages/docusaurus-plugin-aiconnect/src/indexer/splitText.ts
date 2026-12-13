// Splits a section's text into pieces small enough for a search result, at line breaks where it can, so a
// long section does not crowd every other result out of the model's context.

export function splitText(text: string, maxLength: number): string[] {
  if (text.length <= maxLength) {
    return [text];
  }
  const pieces: string[] = [];
  let piece = '';
  for (const line of text.split('\n')) {
    for (const part of hardSplit(line, maxLength)) {
      if (piece !== '' && piece.length + 1 + part.length > maxLength) {
        pieces.push(piece.trim());
        piece = '';
      }
      piece = piece === '' ? part : `${piece}\n${part}`;
    }
  }
  if (piece.trim() !== '') {
    pieces.push(piece.trim());
  }
  return pieces.filter((p) => p !== '');
}

/** A single line longer than the limit, such as a minified snippet, is cut at the limit. */
function hardSplit(line: string, maxLength: number): string[] {
  const parts: string[] = [];
  for (let start = 0; start < line.length; start += maxLength) {
    parts.push(line.slice(start, start + maxLength));
  }
  return parts.length > 0 ? parts : [''];
}
