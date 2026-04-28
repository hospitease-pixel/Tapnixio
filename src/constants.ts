import { BusinessCard } from "./types";

export const ADMIN_EMAIL = 'sofi122112@gmail.com';

export const DEFAULT_COLORS = {
  cardBg: "#ffffff",
  coverBg: "#000000",
  name: "#111827",
  org: "#fbbf24", // Lemon yellow accent
  title: "#1f2937",
  bio: "#6b7280",
  separator: "#9ca3af",
  wave: "#fbbf24",
  mainBtn: "#000000", // Premium Black
  contactBtn: "#000000",
  utilBtn: "#f3f4f6",
  mainBtnText: "#ffffff",
  contactBtnText: "#ffffff",
  utilBtnText: "#1f2937",
  qrBtnText: "#1f2937",
  orderBtnText: "#1f2937"
};

export const INITIAL_CARD_DATA: Omit<BusinessCard, 'id' | 'userId' | 'createdAt' | 'updatedAt'> = {
  name: "Sofonias Genanaw",
  organization: "TapNix",
  title: "Sales & Marketing Manager",
  bio: "One Tap. Done. Networking reinvented for the digital age.",
  image: "https://i.ibb.co/VYgNpFPY/f97ad8c3-a99e-449e-8c0e-f4fcd3d6b112.png",
  logo: "https://i.ibb.co/SwR502xf/Untitled-design-10.png",
  phones: ["+251920508303"],
  emails: ["info@tapnix.com"],
  website: "https://tapnix.com",
  location: "",
  paymentUrl: "https://tapnix.com/pay",
  qrLink: "",
  socialLinks: [
    { platform: 'whatsapp', url: 'https://wa.me/251920508303' },
    { platform: 'linkedin', url: 'https://linkedin.com' },
    { platform: 'telegram', url: 'https://t.me/tapnix' }
  ],
  customLinks: [],
  portfolio: "",
  colors: DEFAULT_COLORS,
  stats: {
    views: 0,
    clicks: {}
  }
};
