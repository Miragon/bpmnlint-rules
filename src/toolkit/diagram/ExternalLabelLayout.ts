import type { Rect } from '../geometry';
import { ArialFont } from './ArialFont';

/**
 * bpmn-js draws external labels at its default font size minus one (`externalStyle` in
 * `lib/draw/TextRenderer.js`).
 */
const LABEL_FONT = new ArialFont(11);

/**
 * The height of one line of an external label: its font size times bpmn-js's line height ratio of
 * 1.2 (`LINE_HEIGHT_RATIO` in `lib/draw/TextRenderer.js`).
 */
const LINE_HEIGHT = 11 * 1.2;

const SOFT_BREAK = '\u00AD';
const WORD_SEPARATOR = /[\s\u00AD-]/;
const WORD_SEPARATORS = new RegExp(WORD_SEPARATOR, 'g');
const EXPLICIT_LINE_BREAK = /\u00AD?\r?\n/;

export interface BrokenWord {
  /**
   * The word bpmn-js breaks across two lines.
   */
  word: string;
  /**
   * The smallest whole-pixel width above the label's at which bpmn-js keeps every word whole.
   */
  requiredWidth: number;
}

/**
 * The text between two explicit line breaks.
 */
interface ExplicitLine {
  text: string;
  /**
   * Entry `i` is the width of `text.slice(i)` as `getTextBBox` measures it: without trailing
   * whitespace.
   */
  suffixWidths: readonly number[];
}

/**
 * One line bpmn-js draws: the text left when the line starts, and how many of its characters fit
 * on it.
 */
interface DrawnLine {
  rest: string;
  fitLength: number;
}

/**
 * The line layout bpmn-js 18 gives the text of an external label (the name below an event, a
 * gateway or beside a sequence flow), predicted without a browser. It ports `layoutText` from
 * `diagram-js/lib/util/Text.js` step by step, quirks included, and measures in {@link ArialFont}.
 *
 * It answers one question: does bpmn-js break a word of the text inside it when the label is a
 * given width wide? That is not the same as "is the word wider than the label": diagram-js
 * shortens a line that is too wide by the share of characters that fit, so a word can break even
 * though it would fit on its own.
 *
 * diagram-js measures the whole rest of the text again for every line, which takes time quadratic
 * in its length. This port looks those widths up instead, so a layout takes linear time.
 */
export class ExternalLabelLayout {
  /**
   * `undefined` when the text holds a character without known font metrics, so its layout cannot
   * be predicted.
   */
  private readonly explicitLines: readonly ExplicitLine[] | undefined;

  constructor(text: string) {
    const explicitLines: ExplicitLine[] = [];

    for (const line of text.split(EXPLICIT_LINE_BREAK)) {
      const suffixWidths = LABEL_FONT.suffixWidths(line.trimEnd());

      if (suffixWidths === undefined) {
        this.explicitLines = undefined;
        return;
      }

      explicitLines.push({ text: line, suffixWidths });
    }

    this.explicitLines = explicitLines;
  }

  /**
   * The word bpmn-js breaks inside when the label is `labelWidth` wide, and the width that keeps
   * every word whole. `undefined` when no word breaks, when only a label wider than `maxWidth`
   * keeps every word whole, or when the text holds a character without known font metrics, so its
   * layout cannot be predicted.
   */
  brokenWord(labelWidth: number, maxWidth: number): BrokenWord | undefined {
    const explicitLines = this.explicitLines;

    if (explicitLines === undefined) {
      return undefined;
    }

    const word = this.firstBrokenWord(explicitLines, labelWidth);

    if (word === undefined) {
      return undefined;
    }

    // Search upwards for the first width without a break. A wider label has never broken a word
    // that a narrower one kept whole (checked against bpmn-js and thousands of random names), and
    // every line fits whole from the widest one on, so the search ends there at the latest. It
    // stops at `maxWidth`: each step lays the whole text out again.
    const widestLine = Math.ceil(
      explicitLines.reduce((widest, { suffixWidths }) => Math.max(widest, suffixWidths[0]!), 0),
    );

    for (let width = Math.floor(labelWidth) + 1; width <= maxWidth; width += 1) {
      if (width >= widestLine || this.firstBrokenWord(explicitLines, width) === undefined) {
        return { word, requiredWidth: width };
      }
    }

    return undefined;
  }

  /**
   * The bounds bpmn-js draws the label at when its DI bounds are `bounds` (`addLabel` in
   * `lib/import/BpmnImporter.js`): the stored position and width, rounded, and the height of the
   * text laid out in that width, drawn from the top. `undefined` when the text holds a character
   * without known font metrics, so its line count cannot be predicted.
   */
  drawnBounds(bounds: Rect): Rect | undefined {
    if (this.explicitLines === undefined) {
      return undefined;
    }

    const width = Math.round(bounds.width);
    const lineCount = [...this.drawnLines(this.explicitLines, width)].length;

    return {
      x: Math.round(bounds.x),
      y: Math.round(bounds.y),
      width,
      height: Math.ceil(lineCount * LINE_HEIGHT),
    };
  }

  /**
   * Lays the text out like `layoutText` and returns the first word it breaks inside, if any.
   */
  private firstBrokenWord(
    explicitLines: readonly ExplicitLine[],
    maxWidth: number,
  ): string | undefined {
    for (const { rest, fitLength } of this.drawnLines(explicitLines, maxWidth)) {
      if (fitLength < rest.length && this.isInsideWord(rest, fitLength)) {
        return this.wordAround(rest, fitLength);
      }
    }

    return undefined;
  }

  /**
   * Ports the loop of `layoutText`: yields every line it draws, one at a time.
   */
  private *drawnLines(
    explicitLines: readonly ExplicitLine[],
    maxWidth: number,
  ): Generator<DrawnLine> {
    for (const { text, suffixWidths } of explicitLines) {
      let rest = text;

      for (;;) {
        // `rest` is a suffix of `text`, so its width is one of `suffixWidths`.
        const restWidth = suffixWidths[suffixWidths.length - 1 - rest.trimEnd().length]!;
        const fitLength = this.fitLine(rest, restWidth, maxWidth).length;

        yield { rest, fitLength };

        if (fitLength === rest.length) {
          break;
        }

        rest = rest.slice(fitLength).trim();
      }
    }
  }

  /**
   * Ports `layoutNext`: shortens the line, `width` wide, until it fits `maxWidth` or cannot shrink
   * further.
   */
  private fitLine(line: string, width: number, maxWidth: number): string {
    let fitLine = line;
    let fitWidth = width;

    while (fitLine !== ' ' && fitLine !== '' && fitWidth > maxWidth && fitLine.length >= 2) {
      fitLine = this.shortenLine(fitLine, fitWidth, maxWidth);
      fitWidth = this.measure(fitLine)!;
    }

    return fitLine;
  }

  /**
   * Measures a line like `getTextBBox`: without trailing whitespace.
   */
  private measure(line: string): number | undefined {
    return line ? LABEL_FONT.width(line.trimEnd()) : 0;
  }

  /**
   * Ports `shortenLine`: it estimates how many characters fit by their share of the line width,
   * keeps whole words if it can and cuts the first word otherwise.
   */
  private shortenLine(line: string, width: number, maxWidth: number): string {
    const length = Math.max(line.length * (maxWidth / width), 1);

    return this.semanticShorten(line, length) || line.slice(0, Math.max(Math.round(length - 1), 1));
  }

  /**
   * Ports `semanticShorten`, quirks included: it stops at the first empty part and drops a hyphen
   * that no longer fits together with the part before it.
   */
  private semanticShorten(line: string, maxLength: number): string {
    const shortenedParts: string[] = [];
    let length = 0;

    if (WORD_SEPARATOR.test(line)) {
      for (const part of this.splitAtSeparators(line)) {
        if (!part) {
          break;
        }

        if (part.length + length < maxLength) {
          shortenedParts.push(part);
          length += part.length;
        } else {
          if (part === '-' || part === SOFT_BREAK) {
            shortenedParts.pop();
          }

          break;
        }
      }
    }

    if (shortenedParts.at(-1) === SOFT_BREAK) {
      shortenedParts[shortenedParts.length - 1] = '-';
    }

    return shortenedParts.join('');
  }

  /**
   * The parts `line.split(/(\s|-|\u00AD)/g)` returns, one at a time, so a long line is only split
   * as far as its parts fit.
   */
  private *splitAtSeparators(line: string): Generator<string> {
    let partStart = 0;

    for (const separator of line.matchAll(WORD_SEPARATORS)) {
      yield line.slice(partStart, separator.index);
      yield separator[0];
      partStart = separator.index + 1;
    }

    yield line.slice(partStart);
  }

  private isInsideWord(line: string, index: number): boolean {
    return !WORD_SEPARATOR.test(line[index - 1]!) && !WORD_SEPARATOR.test(line[index]!);
  }

  private wordAround(line: string, index: number): string {
    let start = index;
    let end = index;

    while (start > 0 && !WORD_SEPARATOR.test(line[start - 1]!)) {
      start -= 1;
    }

    while (end < line.length && !WORD_SEPARATOR.test(line[end]!)) {
      end += 1;
    }

    return line.slice(start, end);
  }
}
