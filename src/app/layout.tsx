import type { Metadata, Viewport } from "next";
import "@fontsource-variable/roboto-flex/wdth.css";
import "@fontsource-variable/jetbrains-mono";
import "@fontsource-variable/playfair-display/wght-italic.css";
import "./globals.css";
import { site } from "@/content/site";
import { MobileBar } from "@/components/mobile-bar";
import { Footer } from "@/components/footer";
import { CookieBanner } from "@/components/cookie-banner";
import { ScrollTop } from "@/components/scroll-top";
import { Preloader, preloaderScript } from "@/components/preloader";
import { CursorTag } from "@/components/cursor-tag";
import { JsonLd } from "@/components/json-ld";
import { graph, orgSchema, personSchema, websiteSchema } from "@/lib/schema";
import { tokenColor } from "@/lib/tokens";
import { ogImage } from "@/lib/meta";

// Тестовый поддомен закрыт от индексации: сборка с NEXT_PUBLIC_NOINDEX=1 (workflow staging).
const noindex = process.env.NEXT_PUBLIC_NOINDEX === "1";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.title, template: `%s — ${site.name}` },
  description: site.description,
  alternates: { canonical: "/" },
  openGraph: { type: "website", locale: site.locale, siteName: site.name, title: site.title, description: site.description, url: site.url, images: [ogImage] },
  robots: noindex ? { index: false, follow: false } : { index: true, follow: true },
};

// theme-color — один тег: его обновляют скрипт темы и переключатель, чтобы панель браузера меняла цвет вместе с сайтом
export const viewport: Viewport = { colorScheme: "light dark" };
const themeColors = tokenColor("background");

// Тема до первой отрисовки: сохранённый выбор или системная; при «как в системе» следим за сменой темы ОС
const themeScript = `(function(){var d=document.documentElement,m=matchMedia('(prefers-color-scheme: dark)');function s(){var t=null;try{t=localStorage.getItem('theme')}catch(e){}var k=t?t==='dark':m.matches;d.classList.toggle('dark',k);var c=document.querySelector('meta[name="theme-color"]');if(c)c.setAttribute('content',k?'${themeColors.dark}':'${themeColors.light}')}s();m.addEventListener&&m.addEventListener('change',s);if(/[?&]grid(=|&|$)/.test(location.search))d.setAttribute('data-grid','')})()`;

// Команды Метрики сразу попадают в очередь. Сетевой скрипт загружается после первого кадра.
const metrikaScript = (id: number) => `
  (function () {
    const ym = window.ym = window.ym || function () {
      (ym.a = ym.a || []).push(arguments);
    };
    ym.l = Date.now();
    ym(${id}, "init", {
      ssr: true, webvisor: true, clickmap: true, referrer: document.referrer,
      url: location.href, accurateTrackBounce: true, trackLinks: true
    });
    const src = "https://mc.yandex.ru/metrika/tag.js?id=${id}";
    function load() {
      if (Array.from(document.scripts).some((script) => script.src === src)) return;
      const script = document.createElement("script");
      script.async = true;
      script.src = src;
      document.head.appendChild(script);
    }
    function afterLoad() {
      if (window.requestIdleCallback) window.requestIdleCallback(load, { timeout: 1500 });
      else setTimeout(load, 0);
    }
    if (document.readyState === "complete") afterLoad();
    else window.addEventListener("load", afterLoad, { once: true });
    window.addEventListener("pointerdown", load, { once: true, passive: true });
    window.addEventListener("keydown", load, { once: true });
  })();
`;

// Цели Метрики без правки компонентов: клики по телефону, почте и Telegram
const goalsScript = `document.addEventListener('click',function(e){if(!window.ym||!e.target.closest)return;var q=e.target.closest('[data-goal]');if(q)ym(${site.metrikaId},'reachGoal',q.getAttribute('data-goal'));var a=e.target.closest('a');if(!a)return;var h=a.getAttribute('href')||'';var g=h.indexOf('tel:')===0?'phone':h.indexOf('mailto:')===0?'email':h.indexOf('t.me')>-1?'telegram':'';if(g)ym(${site.metrikaId},'reachGoal',g)});`;

// Метки рекламы первого входа (utm_*, yclid) — в sessionStorage, чтобы заявка с любой страницы визита знала кампанию и фразу
const attributionScript = `(function(){try{if(sessionStorage.getItem('ud_attr'))return;var p=new URLSearchParams(location.search),o=[];p.forEach(function(v,k){if(/^utm_|^yclid$/.test(k))o.push(k+'='+v.slice(0,120))});if(o.length)sessionStorage.setItem('ud_attr',o.join('&'))}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const metrika = site.metrikaId > 0 && !noindex;
  return (
    <html lang={site.lang} suppressHydrationWarning data-scroll-behavior="smooth">
      <head>
        <meta name="theme-color" content={themeColors.light} />
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <script dangerouslySetInnerHTML={{ __html: preloaderScript }} />
        <script dangerouslySetInnerHTML={{ __html: attributionScript }} />
        {metrika && <script dangerouslySetInnerHTML={{ __html: metrikaScript(site.metrikaId) + goalsScript }} />}
        <JsonLd data={graph(websiteSchema, orgSchema, personSchema)} />
      </head>
      <body className="flex min-h-screen flex-col">
        <Preloader />
        {metrika && (
          <noscript><div><img src={`https://mc.yandex.ru/watch/${site.metrikaId}`} style={{ position: "absolute", left: "-9999px" }} alt="" /></div></noscript>
        )}
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:bg-card focus:px-3 focus:py-2">К содержанию</a>
        {children}
        <Footer />
        <MobileBar />
        <CookieBanner />
        <ScrollTop />
        <CursorTag />
      </body>
    </html>
  );
}
