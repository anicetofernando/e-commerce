import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { CartDrawer } from "@/components/layout/cart-drawer";
import { Toaster } from "@/components/ui/toaster";
import { Assistant } from "@/components/assistant/assistant";
import { I18nProvider } from "@/components/i18n";
import { assistantEnabled } from "@/lib/assistant";
import { getDictionary, getLang } from "@/lib/i18n/server";
import { getSiteSettings } from "@/lib/data";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const { quoteOnlyMode, phonePrimary } = await getSiteSettings();
  const [lang, dictionary] = [await getLang(), await getDictionary()];
  return (
    <I18nProvider lang={lang} dictionary={dictionary}>
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
      {!quoteOnlyMode && <CartDrawer />}
      {assistantEnabled() && <Assistant phone={phonePrimary} />}
      <Toaster />
    </I18nProvider>
  );
}
