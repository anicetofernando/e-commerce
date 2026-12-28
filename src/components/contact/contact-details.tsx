import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { mapLink } from "@/components/layout/whatsapp";
import { getSiteSettings } from "@/lib/data";
import { getT } from "@/lib/i18n/server";

/** Address, phones, email and opening hours, as set in the admin. */
export async function ContactDetails() {
  const tr = await getT();
  const settings = await getSiteSettings();
  const phones = [settings.phonePrimary, settings.phoneSecondary].filter((p): p is string => Boolean(p));

  return (
    <ul className="space-y-4 text-sm">
      <li className="flex items-start gap-3">
        <MapPin size={18} className="mt-0.5 shrink-0 text-brand-600" />
        <span className="text-ink-600">
          {settings.address}{" "}
          <a href={mapLink(settings.address)} target="_blank" rel="noopener noreferrer" className="font-semibold whitespace-nowrap text-brand-600 hover:text-brand-700">
            {tr("Ver no mapa")}
          </a>
        </span>
      </li>
      <li className="flex items-start gap-3">
        <Phone size={18} className="mt-0.5 shrink-0 text-brand-600" />
        <span className="flex flex-wrap gap-x-4 gap-y-1">
          {phones.map((p) => (
            <a key={p} href={`tel:${p.replace(/\s/g, "")}`} className="text-ink-600 hover:text-brand-600">
              {p}
            </a>
          ))}
        </span>
      </li>
      <li className="flex items-start gap-3">
        <Mail size={18} className="mt-0.5 shrink-0 text-brand-600" />
        <a href={`mailto:${settings.email}`} className="min-w-0 break-words text-ink-600 hover:text-brand-600">
          {settings.email}
        </a>
      </li>
      <li className="flex items-start gap-3">
        <Clock size={18} className="mt-0.5 shrink-0 text-brand-600" />
        <span className="text-ink-600">{tr(settings.hours)}</span>
      </li>
    </ul>
  );
}
