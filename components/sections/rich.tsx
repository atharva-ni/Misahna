import { Fragment } from "react";

/** Text from Shopify: *word* becomes italic, a new line becomes a line break. */
export function Rich({ text }: { text: string }) {
  const lines = text.split(/\r?\n/);
  return (
    <>
      {lines.map((line, i) => (
        <Fragment key={i}>
          {i > 0 && <br />}
          {line.split(/(\*[^*]+\*)/g).map((part, j) =>
            part.startsWith("*") && part.endsWith("*") && part.length > 2 ? (
              <em key={j}>{part.slice(1, -1)}</em>
            ) : (
              <Fragment key={j}>{part}</Fragment>
            ),
          )}
        </Fragment>
      ))}
    </>
  );
}

/** Plain text without the markers, for alt text and labels. */
export const plain = (text: string) => text.replace(/\*/g, "").replace(/\s*\n\s*/g, " ");

/** Each word in its own span, for the word-by-word scroll reveal. */
export function Words({ text }: { text: string }) {
  let k = 0;
  return (
    <>
      {text.split(/(\*[^*]+\*)/g).map((part) => {
        const em = part.startsWith("*") && part.endsWith("*") && part.length > 2;
        const words = (em ? part.slice(1, -1) : part).split(/(\s+)/);
        return words.map((w) =>
          /^\s+$/.test(w) || !w ? (
            w
          ) : em ? (
            <em key={k++} className="w">
              {w}
            </em>
          ) : (
            <span key={k++} className="w">
              {w}
            </span>
          ),
        );
      })}
    </>
  );
}
