"use client";

import { useEffect, useRef, type RefObject } from "react";

/** Runs when the form around `field` is really emptied, for fields that keep their value in React. */
export function useFormReset(field: RefObject<HTMLInputElement | null>, onReset: () => void) {
  const latest = useRef(onReset);
  useEffect(() => {
    latest.current = onReset;
  });
  useEffect(() => {
    const form = field.current?.form;
    if (!form) return;
    // Afterwards, once the form's own handler has decided whether to keep the values.
    const listen = (e: Event) => setTimeout(() => !e.defaultPrevented && latest.current());
    form.addEventListener("reset", listen);
    return () => form.removeEventListener("reset", listen);
  }, [field]);
}
