import type { FormEvent } from "react";

/**
 * React resets a form once its action ends, which turns ticks and lists back to
 * what they were before saving. Edit forms keep what the person just saved, except
 * the chosen photos: those are already uploaded and must not go up again.
 */
export function keepValues(event: FormEvent<HTMLFormElement>) {
  event.preventDefault();
  for (const input of event.currentTarget.querySelectorAll<HTMLInputElement>('input[type="file"]')) input.value = "";
}

/** New-item forms start empty again after saving, but keep what was typed when something has to be corrected. */
export const emptyWhenSaved = (state: { errors?: unknown } | undefined) => (event: FormEvent<HTMLFormElement>) => {
  if (state?.errors) keepValues(event);
};
