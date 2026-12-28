export function whatsappLink(phone: string, text = "Olá Albimaq, gostaria de pedir informações.") {
  const digits = phone.replace(/\D/g, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

/** Opens the address in Google Maps, ready for directions. */
export function mapLink(address: string) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`Albimaq, ${address}`)}`;
}
