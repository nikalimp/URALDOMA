import { tariffs, formatRub, tariffCommon, type Tariff } from "@/content/tariffs";

// Полный состав тарифов: таблица «тариф × этап работ». Колонки — тарифы, строки — подготовка, инженерия, отделка.
const rows: { key: "prep" | "engineering" | "finish"; label: string }[] = [
  { key: "prep", label: "Подготовка и черновые" },
  { key: "engineering", label: "Инженерные системы" },
  { key: "finish", label: "Чистовая отделка" },
];

export function TariffTable({ offers = tariffs }: { offers?: Tariff[] }) {
  const column = offers.length === 2 ? "col-span-4" : "col-span-3";
  return (
    <div>
      {/* Десктоп: 3 колонки подписи + по 3 на тариф — ровно по направляющим, только горизонтальные линии */}
      <div className="hidden md:grid md:grid-cols-12 md:gap-x-5">
        <div className={`${column} border-t border-foreground`} />
        {offers.map((t) => (
          <div key={t.id} className={`${column} border-t border-foreground pt-6 pb-8`}>
            <h3 className="t-lead">{t.name}</h3>
            <p className="t-statement mt-2">{formatRub(t.rate)}<span className="text-small font-normal text-muted-foreground"> / м²</span></p>
            <p className="text-small mt-4 text-earth">{t.forWhom}</p>
          </div>
        ))}
        {rows.map((r) => (
          <div key={r.key} className="contents">
            <div className={`caps ${column} border-t border-border py-6 text-muted-foreground`}>{r.label}</div>
            {offers.map((t) => (
              <p key={t.id} className={`text-small ${column} border-t border-border py-6 leading-relaxed`}>{t[r.key]}</p>
            ))}
          </div>
        ))}
      </div>
      {/* Мобильная версия: тариф за тарифом */}
      <div className="space-y-12 md:hidden">
        {offers.map((t) => (
          <div key={t.id} className="border-t border-foreground pt-6">
            <h3 className="t-lead">{t.name} — {formatRub(t.rate)} / м²</h3>
            <p className="text-small mt-3 text-earth">{t.forWhom}</p>
            <dl className="mt-4">
              {rows.map((r) => (
                <div key={r.key} className="border-t border-border py-4">
                  <dt className="label-mono text-muted-foreground">{r.label}</dt>
                  <dd className="text-small mt-2">{t[r.key]}</dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
      </div>
      <p className="text-small mt-6 text-muted-foreground">{tariffCommon}</p>
    </div>
  );
}
