export function whatsappLink(phone: string, text = "Olá Albimaq, gostaria de pedir informações.") {
  const digits = phone.replace(/\D/g, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}
