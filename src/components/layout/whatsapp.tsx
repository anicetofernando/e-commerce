import { MessageCircle } from "lucide-react";

export function whatsappLink(phone: string, text = "Olá Albimaq, gostaria de pedir informações.") {
  const digits = phone.replace(/\D/g, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

/** Floating WhatsApp button, bottom-right, on every page of the layout. */
export function WhatsAppFloat({ phone }: { phone: string }) {
  return (
    <a
      href={whatsappLink(phone)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Falar connosco no WhatsApp"
      className="group fixed right-5 bottom-5 z-40 flex items-center gap-2"
    >
      <span className="pointer-events-none hidden translate-x-2 rounded-full bg-white px-3 py-1.5 text-sm font-semibold text-ink-800 opacity-0 shadow-lg transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100 sm:block">
        Fale connosco
      </span>
      <span className="relative flex h-14 w-14 items-center justify-center rounded-full bg-[#25d366] text-white shadow-xl shadow-[#25d366]/30 transition-transform duration-300 group-hover:scale-110">
        <span className="animate-wa-ping absolute inset-0 rounded-full bg-[#25d366]" />
        <MessageCircle size={26} className="relative" />
      </span>
    </a>
  );
}
