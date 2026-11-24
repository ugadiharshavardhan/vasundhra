import { Fragment } from "react";

export function RevealWords({ text }) {
  const words = String(text || "").trim().split(/\s+/);
  return (
    <span className="house-words">
      {words.map((word, index) => (
        <Fragment key={`${index}-${word}`}>
          <span className="house-word-mask"><span data-house-word>{word}</span></span>
          {index < words.length - 1 ? " " : null}
        </Fragment>
      ))}
    </span>
  );
}
