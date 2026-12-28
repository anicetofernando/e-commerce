import { Fragment } from "react";

/** Text with **bold** parts, which are the words written on the screen. */
export function Rich({ text }: { text: string }) {
  return text.split("**").map((part, i) => (i % 2 ? <strong key={i} className="font-semibold text-ink-900">{part}</strong> : <Fragment key={i}>{part}</Fragment>));
}
