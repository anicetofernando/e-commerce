import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { CartDrawer } from "@/components/layout/cart-drawer";
import { Toaster } from "@/components/ui/toaster";
import { Assistant } from "@/components/assistant/assistant";
import { I18nProvider } from "@/components/i18n";
import { getDictionary, getLang } from "@/lib/i18n/server";
import { getSiteSettings } from "@/lib/data";
import { ThemeStyle } from "@/components/layout/theme-style";
import { cookies } from "next/headers";
import { CookieNotice } from "@/components/consent/cookie-notice";
import { CONSENT_COOKIE } from "@/lib/consent";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  // The language first: it reads a cookie, so nothing here is fetched while the site is being built.
  const [lang, dictionary] = [await getLang(), await getDictionary()];
  const { quoteOnlyMode, phonePrimary, theme } = await getSiteSettings();
  const answered = (await cookies()).has(CONSENT_COOKIE);
  return (
    <I18nProvider lang={lang} dictionary={dictionary}>
      <ThemeStyle theme={theme} />
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
      {!quoteOnlyMode && <CartDrawer />}
      <Assistant phone={phonePrimary} />
      <CookieNotice answered={answered} />
      <Toaster />
    </I18nProvider>
  );
}
