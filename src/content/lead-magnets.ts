export type LeadMagnetId = "smeta" | "priemka";

export type LeadMagnetDoc = {
  id: LeadMagnetId;
  badge: string;
  title: string;
  shortTitle: string;
  desc: string;
  href: string;
  fileName: string;
  meta: string;
  bullets: string[];
};

export const leadMagnets: LeadMagnetDoc[] = [
  {
    id: "smeta",
    badge: "PDF · 4 стр.",
    title: "Реальная смета ремонта новостройки 2026 (60 / 80 / 110 м²)",
    shortTitle: "Реальная смета ремонта 2026 (PDF)",
    desc: "Постатейная разбивка работ, черновых и чистовых материалов по этапам плюс 12 скрытых допработ, на которых смету занижают на 25⁠–⁠40%.",
    href: "/docs/uraldoma-smeta-2026.pdf",
    fileName: "uraldoma-smeta-2026.pdf",
    meta: "PDF · 4 страницы · актуально на 2026 год",
    bullets: [
      "Готовые сметы по этапам для квартир 60, 80 и 110 м²",
      "Ориентиры по черновым, чистовым материалам и срокам",
      "12 скрытых статей, из-за которых смета растёт в процессе",
    ],
  },
  {
    id: "priemka",
    badge: "PDF · 4 стр.",
    title: "Чек-лист приёмки новостройки и white box: 47 пунктов",
    shortTitle: "Чек-лист приёмки: 47 пунктов (PDF)",
    desc: "Что проверить в новой квартире до подписания акта, чтобы застройщик исправил дефекты за свой счёт — экономия 150⁠–⁠400 тыс. ₽.",
    href: "/docs/uraldoma-priemka-47.pdf",
    fileName: "uraldoma-priemka-47.pdf",
    meta: "PDF · 4 страницы · удобно распечатать",
    bullets: [
      "47 пунктов с чекбоксами: окна, стены, стяжка, инженерия",
      "Топ-5 самых дорогих дефектов в ЖК Екатеринбурга",
      "Инструкция: что взять с собой и как оформить акт осмотра",
    ],
  },
];
