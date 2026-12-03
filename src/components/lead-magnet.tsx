"use client";

import { useState } from "react";
import { leadMagnets, type LeadMagnetId } from "@/content/lead-magnets";
import { site } from "@/content/site";
import { Container, Grid, Section } from "@/components/container";
import { LeadForm } from "@/components/lead-form";
import { cn } from "@/lib/utils";

type Props = {
  source: string;
  defaultDoc?: LeadMagnetId;
  title?: string;
  subtitle?: string;
};

export function LeadMagnetSection({
  source,
  defaultDoc = "smeta",
  title = "Не готовы к замеру прямо сейчас? Скачайте полезные PDF-гайды",
  subtitle = "Оставьте телефон — сразу откроем оба файла без воды: реальную смету ремонта новостройки 2026 и чек-лист приёмки на 47 пунктов.",
}: Props) {
  const [selectedId, setSelectedId] = useState<LeadMagnetId>(defaultDoc);
  const selected = leadMagnets.find((d) => d.id === selectedId) ?? leadMagnets[0];

  const handleSent = () => {
    window.ym?.(site.metrikaId, "reachGoal", "lead_magnet", { source, doc: selected.id });
    try {
      window.open(selected.href, "_blank", "noopener");
    } catch {
      // Браузер может заблокировать всплывающее окно — ссылки показаны в экране успеха
    }
  };

  const sentPanel = (
    <div role="status" className="border-t border-border pt-6 text-foreground">
      <p className="caps text-brand">Доступ открыт</p>
      <p className="t-lead mt-2">Оба PDF-гайда готовы к просмотру</p>
      <p className="text-small mt-2 text-muted-foreground">
        Если файл не открылся автоматически, нажмите на нужный документ ниже — его можно сохранить на телефон или распечатать.
      </p>
      <div className="mt-5 flex flex-col gap-3">
        {leadMagnets.map((doc) => (
          <a
            key={doc.id}
            href={doc.href}
            target="_blank"
            rel="noopener"
            download={doc.fileName}
            className={cn(
              "text-small flex min-h-[48px] items-center justify-between gap-4 rounded-pill px-5 font-medium transition-colors",
              doc.id === selected.id
                ? "bg-foreground text-background hover:bg-brand hover:text-on-brand"
                : "border border-border text-foreground hover:border-foreground",
            )}
          >
            <span>{doc.shortTitle}</span>
            <span aria-hidden="true">↓</span>
          </a>
        ))}
      </div>
    </div>
  );

  return (
    <Section className="bg-panel text-panel-foreground">
      <Container>
        <Grid className="gap-y-10 md:items-start">
          <div className="md:col-span-7">
            <p className="caps text-brand">Бесплатные материалы · PDF</p>
            <h2 className="t-statement mt-4 max-w-[22ch]">{title}</h2>
            <p className="text-body mt-4 max-w-[52ch] text-panel-muted">{subtitle}</p>

            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2" role="radiogroup" aria-label="Выберите основной PDF-гайд">
              {leadMagnets.map((doc) => {
                const active = doc.id === selected.id;
                return (
                  <button
                    key={doc.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setSelectedId(doc.id)}
                    className={cn(
                      "flex flex-col border p-5 text-left transition-colors",
                      active
                        ? "border-brand bg-card text-foreground"
                        : "border-panel-line bg-panel text-panel-foreground hover:border-panel-foreground",
                    )}
                  >
                    <span className="caps text-brand">{doc.badge}</span>
                    <span className="t-lead mt-2">{doc.title}</span>
                    <ul className="mt-3 space-y-1.5">
                      {doc.bullets.map((b) => (
                        <li key={b} className="text-small flex gap-2 text-muted-foreground">
                          <span aria-hidden="true" className="text-brand">—</span>
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="border border-panel-line bg-card p-6 text-foreground md:col-span-5 md:p-8">
            <p className="caps text-brand">Откроем сразу после отправки</p>
            <p className="t-lead mt-2">Получить оба PDF-файла</p>
            <p className="text-small mt-2 text-muted-foreground">
              Первым откроется: <strong className="font-medium text-foreground">{selected.shortTitle}</strong>. Второй файл тоже сразу будет доступен для скачивания.
            </p>
            <LeadForm
              source={`lead-magnet:${source}`}
              extra={`Выбранный PDF: ${selected.shortTitle}`}
              button="Открыть PDF-гайды"
              label="Получить PDF-гайды по ремонту"
              className="mt-6"
              sent={sentPanel}
              onSent={handleSent}
            />
          </div>
        </Grid>
      </Container>
    </Section>
  );
}
