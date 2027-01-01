import Link from "next/link";
import { notFound } from "next/navigation";
import { services, serviceBySlug } from "@/content/services";
import { cases } from "@/content/cases";
import { tariffs } from "@/content/tariffs";
import { Container, Grid, Section, SectionHead, Label, H2, linkArrow, btnPrimary } from "@/components/container";
import { PageHead } from "@/components/page-head";
import { StickyList } from "@/components/sticky-list";
import { site } from "@/content/site";
import { FaqList } from "@/components/faq";
import { CtaSection } from "@/components/cta";
import { QuickLeadCard } from "@/components/quick-lead";
import { LeadMagnetSection } from "@/components/lead-magnet";
import { RenovationProof } from "@/components/renovation-proof";
import { CaseCard } from "@/components/case-card";
import { TariffTable } from "@/components/tariff-table";
import { JsonLd } from "@/components/json-ld";
import { breadcrumbs, faqSchema, graph, serviceSchema } from "@/lib/schema";
import { getPosts } from "@/lib/posts";
import { pageMeta } from "@/lib/meta";
import { pic } from "@/content/photos";

export const dynamicParams = false;
export function generateStaticParams() {
  return services.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const s = serviceBySlug((await params).slug);
  if (!s) return {};
  return pageMeta({ title: s.metaTitle, description: s.metaDescription, path: `/services/${s.slug}/`, image: `${pic(s.cover).base}.webp` });
}

export default async function ServicePage({ params }: { params: Promise<{ slug: string }> }) {
  const s = serviceBySlug((await params).slug);
  if (!s) notFound();
  const path = `/services/${s.slug}/`;
  const projectEstimate = s.slug === "designer-renovation";
  const posts = getPosts().filter((p) => s.articles.includes(p.slug));
  const related = s.related.map((r) => serviceBySlug(r)).filter((x) => x !== undefined);
  const examples = cases.filter((c) => c.kind !== "коммерция").slice(0, 3);
  let n = 0;
  const num = () => String(++n).padStart(2, "0");

  return (
    <>
      <JsonLd data={graph(serviceSchema(s), faqSchema(s.faq), breadcrumbs([{ name: "Главная", path: "/" }, { name: "Услуги", path: "/services/" }, { name: s.title, path }]))} />
      <PageHead
        crumbs={[{ name: "Главная", path: "/" }, { name: "Услуги", path: "/services/" }, { name: s.title }]}
        h1={s.h1}
        answer={s.answer}
        eyebrow={s.priceFrom}
        photo={s.cover}
        aside={projectEstimate && (
          <div id="project-estimate">
            <QuickLeadCard
              source="design-project-estimate"
              title="Смета по готовому дизайн-проекту"
              subtitle="Объясним, как прислать проект. По чертежам уточним объём отделки и инженерных работ."
              button="Запросить смету"
            />
          </div>
        )}
      >
        {!projectEstimate && <a href="#lead" className={`${linkArrow} mt-6`}>Бесплатный замер <span aria-hidden="true">→</span></a>}
      </PageHead>

      <Section className="pt-0 md:pt-0">
        <Container>
          <Grid>
            <p className="caps pt-[0.6em] text-muted-foreground md:col-span-3">Кому подходит</p>
              <H2 className="md:col-span-9 md:col-start-4">Когда это <em>ваш вариант</em></H2>
            <ul className="border-t border-border md:col-span-9 md:col-start-4 md:mt-16">
              {s.forWhom.map((f) => <li key={f} className="t-lead border-b border-border py-5">{f}</li>)}
            </ul>
          </Grid>
        </Container>
      </Section>

      <Section>
        <Container>
          <StickyList label="Что входит" title={<>Что входит <em>в работу</em></>} aside={s.short} action={<a href={site.cta.href} className={btnPrimary}>{site.cta.label}<span aria-hidden="true">→</span></a>} items={s.includes} />
        </Container>
      </Section>

      <Section>
        <Container>
          <SectionHead n={num()} label="Стоимость" title={<>Сколько <em>стоит</em></>} aside={`Срок: ${s.timeline}. Цена работ фиксируется в договоре после бесплатного замера.`} />
          {s.showTariffs ? (
            <TariffTable offers={projectEstimate ? tariffs.filter((t) => s.prices.some((p) => p.amount === t.rate)) : undefined} />
          ) : (
            <div role="table" aria-label={`Цены: ${s.title}`} className="border-t border-border">
              {s.prices.map((p) => (
                <div key={p.name} role="row" className="grid grid-cols-1 gap-x-gutter gap-y-1 border-b border-border py-5 md:grid-cols-12 md:items-baseline">
                  <span role="rowheader" className="t-lead md:col-span-6">{p.name}</span>
                  <span role="cell" className="t-lead whitespace-nowrap md:col-span-3">{p.value}</span>
                  <span role="cell" className="text-small text-muted-foreground md:col-span-3">{p.note}</span>
                </div>
              ))}
            </div>
          )}
          <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-3">
            <Link href="/prices/#calculator" className={linkArrow}>Рассчитать стоимость <span aria-hidden="true">→</span></Link>
            <Link href="/warranty/" className="text-small underline underline-offset-4 hover:text-brand">Договор и гарантия 2 года →</Link>
            <Link href="/knowledge/" className="text-small underline underline-offset-4 hover:text-brand">Справочник материалов и калькуляторы →</Link>
          </div>
        </Container>
      </Section>

      <Section>
        <Container>
          <SectionHead n={num()} label="Как работаем" title={<>Как проходит <em>работа</em></>} />
          <ol className="grid grid-cols-1 gap-x-5 sm:grid-cols-2 md:grid-cols-4">
            {s.process.map((p, i) => (
              <li key={p.title} className="border-t border-border pt-5 pb-10">
                <span className="text-small font-mono text-brand">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="t-lead mt-3">{p.title}</h3>
                <p className="text-small mt-2 text-earth">{p.text}</p>
              </li>
            ))}
          </ol>
        </Container>
      </Section>

      <Section>
        <Container>
          <SectionHead n={num()} label="Портфолио" title={<>Наши <em>объекты</em></>} aside={<Link href="/portfolio/" className={linkArrow}>Все объекты <span aria-hidden="true">→</span></Link>} />
          <div className="grid grid-cols-1 gap-x-gutter gap-y-12 md:grid-cols-2">
            {examples.map((c, i) => <CaseCard key={c.slug} c={c} index={`(0${i + 1})`} className={i === 1 ? "md:mt-16" : ""} />)}
          </div>
        </Container>
      </Section>

      {s.faq.length > 0 && (
        <Section>
          <Container>
            <Grid>
              <p className="caps pt-[0.6em] text-muted-foreground md:col-span-3">Вопросы</p>
              <H2 className="md:col-span-9 md:col-start-4">Частые <em>вопросы</em></H2>
              <FaqList items={s.faq} className="md:col-span-9 md:col-start-4 md:mt-16" />
            </Grid>
          </Container>
        </Section>
      )}

      {(related.length > 0 || posts.length > 0) && (
        <Section>
          <Container>
            <Grid>
              {related.length > 0 && (
                <nav aria-label="Связанные услуги" className="md:col-span-6">
                  <Label>Ещё услуги</Label>
                  <ul className="border-t border-border">
                    {related.map((r) => (
                      <li key={r.slug}><Link href={`/services/${r.slug}/`} className="t-lead flex justify-between border-b border-border py-4 hover:text-brand">{r.title}<span aria-hidden="true" className="text-brand">→</span></Link></li>
                    ))}
                  </ul>
                </nav>
              )}
              {posts.length > 0 && (
                <nav aria-label="Статьи по теме" className="md:col-span-6 md:col-start-7">
                  <Label>Статьи по теме</Label>
                  <ul className="border-t border-border">
                    {posts.map((p) => (
                      <li key={p.slug}><Link href={`/articles/${p.slug}/`} className="t-lead flex justify-between gap-4 border-b border-border py-4 hover:text-brand">{p.title}<span aria-hidden="true" className="text-brand">→</span></Link></li>
                    ))}
                  </ul>
                </nav>
              )}
            </Grid>
          </Container>
        </Section>
      )}

      {projectEstimate && (
        <>
          <RenovationProof />
          <LeadMagnetSection source="design-project" defaultDoc="smeta" />
        </>
      )}
      <CtaSection source={`service:${s.slug}`} />
    </>
  );
}
