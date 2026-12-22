import { Footer } from "@/components/layout/footer";
import { CartDrawer } from "@/components/layout/cart-drawer";
import { Toaster } from "@/components/ui/toaster";
import { HeaderNovo } from "@/components/novo/header-novo";
import { WhatsAppFloat } from "@/components/novo/whatsapp";
import { getSiteSettings } from "@/lib/data";

/** Layout for the new home test page: new header and menu, same footer. */
export default async function NovoLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSiteSettings();
  return (
    <>
      <HeaderNovo homeHref="/novo-inicio" />
      <main className="flex-1">{children}</main>
      <Footer />
      {!settings.quoteOnlyMode && <CartDrawer />}
      <WhatsAppFloat phone={settings.whatsapp} />
      <Toaster />
    </>
  );
}
