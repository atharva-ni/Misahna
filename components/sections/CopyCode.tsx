"use client";

import { useState } from "react";

export function CopyCode({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      className="code"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(code);
          setCopied(true);
          window.setTimeout(() => setCopied(false), 1800);
        } catch {
          // Clipboard blocked: the code is still on screen to type.
        }
      }}
    >
      <span className="code-label">Code</span>
      <span className="code-value">{code}</span>
      <span className="code-action" aria-live="polite">
        {copied ? "Copied" : "Copy"}
      </span>
    </button>
  );
}
