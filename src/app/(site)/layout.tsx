import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { CartDrawer } from "@/components/layout/cart-drawer";
import { Toaster } from "@/components/ui/toaster";
import { WhatsAppFloat } from "@/components/layout/whatsapp";
import { getSiteSettings } from "@/lib/data";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const { quoteOnlyMode, whatsapp } = await getSiteSettings();
  return (
    <>
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
      {!quoteOnlyMode && <CartDrawer />}
      <WhatsAppFloat phone={whatsapp} />
      <Toaster />
    </>
  );
}
