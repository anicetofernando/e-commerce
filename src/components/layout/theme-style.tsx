import { themeVariables, type SiteTheme } from "@/lib/theme";

/** The colours chosen in the panel, over the original ones. Only colours get here: see readTheme. */
export function ThemeStyle({ theme }: { theme: SiteTheme }) {
  const css = Object.entries(themeVariables(theme)).map(([name, hex]) => `${name}:${hex}`).join(";");
  return css && <style dangerouslySetInnerHTML={{ __html: `:root{${css}}` }} />;
}
