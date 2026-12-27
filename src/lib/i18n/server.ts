import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { EN } from "./en";
import { LANG_COOKIE, makeTranslate, type Lang } from "./shared";

/** Language chosen with the button in the header; Portuguese unless it is English. */
export const getLang = cache(async (): Promise<Lang> => {
  return (await cookies()).get(LANG_COOKIE)?.value === "en" ? "en" : "pt";
});

export const getDictionary = async () => ((await getLang()) === "en" ? EN : null);

export const getT = cache(async () => makeTranslate(await getDictionary()));
