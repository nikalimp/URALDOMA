import { home } from "@/content/home";
import { reviews, reviewsSource } from "@/content/reviews";
import { Container, Grid, H2, Section, SectionHead } from "./container";

export function RenovationProof() {
  return (
    <Section>
      <Container>
        <SectionHead
          label="Отзывы"
          title={<>Что говорят <em>клиенты после сдачи</em></>}
          aside={`Проверенные отзывы на ${reviewsSource.name}.`}
        />
        <ul className="grid grid-cols-1 gap-x-gutter md:grid-cols-3">
          {reviews.slice(0, 3).map((r) => (
            <li key={r.name + r.date} className="border-t border-border pt-5 pb-8">
              <blockquote className="text-body">«{r.text}»</blockquote>
              <p className="text-small mt-4 font-medium">{r.name}{r.object ? `, ${r.object}` : ""}</p>
              <p className="text-small text-muted-foreground">{reviewsSource.name}, {r.date}</p>
            </li>
          ))}
        </ul>
        <a href={reviewsSource.url} target="_blank" rel="noopener" className="text-small underline underline-offset-4">Все отзывы на {reviewsSource.name} <span aria-hidden="true">↗</span></a>

        <Grid className="mt-16 border-t border-border pt-14 md:mt-20">
          <p className="caps pt-[0.6em] text-muted-foreground md:col-span-3">Договор</p>
          <H2 className="md:col-span-9 md:col-start-4">Что <em>закреплено</em> в договоре</H2>
          <dl className="grid grid-cols-1 gap-x-gutter md:col-span-9 md:col-start-4 md:mt-12 md:grid-cols-2">
            {home.contract.map((c) => (
              <div key={c.title} className="border-t border-border pt-5 pb-8">
                <dt className="t-lead">{c.title}</dt>
                <dd className="text-small mt-3 text-earth">{c.text}</dd>
              </div>
            ))}
          </dl>
        </Grid>
      </Container>
    </Section>
  );
}
