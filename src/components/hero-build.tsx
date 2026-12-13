"use client";

import { useEffect, useRef, useState } from "react";
import type { Pic } from "@/content/photos";
import { Img } from "@/components/photo";
import { Container } from "@/components/container";

export type BuildStep = { n: string; title: string; text: string };

// Обложка главной «стройка по скроллу» (03-design §13, референс Ника 11.11.2026): кадр на весь экран закреплён,
// пока секция прокручивается; прокрутка ведёт ролик от бетонной коробки до готовой кухни (video.currentTime = доля).
// Поверх — H1 и шаги ремонта, сменяются по доле прокрутки. Ролика ещё нет — фото объекта «проявляется»:
// из серого бетона в цвет (CSS-фильтр от --p). Весь текст — в HTML; при «уменьшить движение» и без JS —
// финальный кадр и H1, без прокрутки ролика.
// frames — кадры стройки от бетона до готовой кухни (1920 и 960 px по ширине). Сменяются растворением по прокрутке.
export type BuildFrame = { src: string; small: string; alt: string };
// assembly — сборка по элементам, как в референсе: база (пустая комната после чистовой) и финальное фото,
// из которого по маскам проявляются элементы — нижний ряд, фартук, пенал, верхние шкафы, свет, стол.
// points — многоугольник в координатах кадра 1920×1080; from/to — отрезок --q, на котором элемент появляется;
// dy — откуда он «приезжает», % высоты (+ снизу, − сверху). Маска с растушёвкой, размер cover — совпадает с object-cover.
export type BuildPart = { points: string; from: number; to: number; dy: number };
const maskUrl = (points: string) =>
  `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='1920' height='1080' viewBox='0 0 1920 1080'><filter id='b' x='-5%' y='-5%' width='110%' height='110%'><feGaussianBlur stdDeviation='5'/></filter><polygon points='${points}' fill='white' filter='url(%23b)'/></svg>`).replace(/%2523/g, "%23")}")`;

export function HeroBuild({ photo, video, frames, assembly, steps, intro = 0.12, children }: { photo: Pic; video?: { src: string; small?: string; poster: string; end: string; alt: string }; frames?: BuildFrame[]; assembly?: { base: BuildFrame; final: BuildFrame; parts: BuildPart[] }; steps: BuildStep[]; intro?: number; children: React.ReactNode }) {
  const sec = useRef<HTMLElement>(null);
  const vid = useRef<HTMLVideoElement>(null);
  const [step, setStep] = useState(0); // 0…steps.length-1 — активный этап ролика

  useEffect(() => {
    void intro;
    const el = sec.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const v = vid.current;
    let raf = 0, target = 0, blobUrl = "", cancelled = false;
    let prime = () => {};
    let startMobileVideo = () => {};
    // Ролик грузим целиком в Blob со стримингом прогресса (--pl-p для прелоадера):
    // прелоадер не уходит, пока видео полностью не скачалось и не декодировало первый кадр.
    if (v && video) {
      const mobile = matchMedia("(max-width: 767px)").matches;
      const src = mobile && video.small ? video.small : video.src;
      const root = document.documentElement;
      let primed = false, signaled = false;
      const setProgress = (p: number) => root.style.setProperty("--pl-p", Math.min(1, Math.max(0.04, p)).toFixed(3));
      const signalReady = () => { if (signaled || cancelled) return; signaled = true; setProgress(1); dispatchEvent(new Event("hero-video-ready")); };
      const loadFull = async () => {
        try {
          const res = await fetch(src);
          if (!res.ok) throw new Error("fetch");
          const total = Number(res.headers.get("content-length")) || 0;
          let blob: Blob;
          if (res.body && typeof res.body.getReader === "function") {
            const reader = res.body.getReader();
            const chunks: BlobPart[] = [];
            let loaded = 0;
            for (;;) {
              const { done, value } = await reader.read();
              if (done || cancelled) break;
              if (value) {
                chunks.push(value);
                loaded += value.byteLength;
                const frac = total > 0 ? loaded / total : 1 - Math.exp(-loaded / 8_000_000);
                setProgress(0.05 + frac * 0.89);
              }
            }
            if (cancelled) return;
            blob = new Blob(chunks, { type: "video/mp4" });
          } else {
            blob = await res.blob();
            if (cancelled) return;
            setProgress(0.94);
          }
          blobUrl = URL.createObjectURL(blob);
          v.src = blobUrl;
          v.load();
        } catch {
          if (cancelled) return;
          v.src = src;
          v.load();
        }
      };
      // На телефоне сначала показываем постер. Видео подключается при первой прокрутке.
      if (mobile) {
        startMobileVideo = () => {
          v.src = src;
          v.load();
        };
        addEventListener("scroll", startMobileVideo, { passive: true, once: true });
        if (scrollY > 0) {
          removeEventListener("scroll", startMobileVideo);
          startMobileVideo();
        }
      } else {
        void loadFull();
      }
      // iOS Safari не рисует кадры при перемотке, пока ролик ни разу не играл: короткий play/pause без звука «будит» декодер.
      // Если браузер запретил автозапуск, будим на первом касании или прокрутке.
      prime = () => {
        if (primed || cancelled || !v.readyState) return;
        primed = true;
        v.play().then(() => { v.pause(); seek(); }).catch(() => { primed = false; }).finally(signalReady);
      };
      v.addEventListener("loadeddata", prime);
      v.addEventListener("canplaythrough", signalReady, { once: true });
      v.addEventListener("error", signalReady, { once: true });
      addEventListener("touchstart", prime, { passive: true, once: true });
      addEventListener("scroll", prime, { passive: true });
    }
    // Плавное ведение ролика по скроллу через lerp в одном rAF-цикле: колёсико мыши не дёргает кадры,
    // а декодер получает не больше одного seek на кадр (в самом видео отключены B-кадры, -bf 0 -g 2).
    let cur = 0, loop = 0;
    const at = (p: number) => (v ? Math.min(p * v.duration, v.duration - 0.05) : 0);
    const stepVideo = () => {
      loop = 0;
      if (!v || !v.duration) return;
      const diff = target - cur;
      cur = Math.abs(diff) < 0.0015 ? target : cur + diff * 0.18;
      const want = at(cur);
      if (!v.seeking && Math.abs(v.currentTime - want) > 0.025) v.currentTime = want;
      if (Math.abs(target - cur) >= 0.0015 || Math.abs(v.currentTime - at(target)) > 0.04) {
        loop = requestAnimationFrame(stepVideo);
      }
    };
    const seek = () => { if (!loop) loop = requestAnimationFrame(stepVideo); };
    v?.addEventListener("seeked", () => { if (Math.abs(v.currentTime - at(target)) > 0.04) seek(); });
    v?.addEventListener("loadedmetadata", () => { cur = target; if (v) v.currentTime = at(cur); });
    const update = () => {
      const travel = Math.max(1, el.offsetHeight - innerHeight);
      const p = Math.min(1, Math.max(0, -el.getBoundingClientRect().top / travel));
      el.style.setProperty("--p", p.toFixed(3));
      el.style.setProperty("--q", Math.min(1, Math.max(0, (p - 0.12) / 0.8)).toFixed(3));
      target = p;
      seek();
      // Делим прокрутку между этапами ролика (0…steps.length-1)
      const count = Math.max(1, steps.length);
      setStep(Math.min(count - 1, Math.floor(p * count)));
    };
    const on = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(update); };
    el.style.setProperty("--p", "0");
    el.style.setProperty("--q", "0");
    update();
    addEventListener("scroll", on, { passive: true });
    addEventListener("resize", on);
    return () => { cancelled = true; removeEventListener("scroll", on); removeEventListener("resize", on); cancelAnimationFrame(raf); cancelAnimationFrame(loop); removeEventListener("touchstart", prime); removeEventListener("scroll", prime); removeEventListener("scroll", startMobileVideo); if (blobUrl) URL.revokeObjectURL(blobUrl); };
  }, [steps.length, video, intro]);

  return (
    <section ref={sec} aria-label="Первый экран" className="hero-build relative -mt-[64px] h-[400svh] md:-mt-[72px] md:h-[500svh]">
      <div className="sticky top-0 h-svh overflow-hidden bg-secondary">
        {video ? (
          <>
            {/* Ролик получает src после гидратации на десктопе и после прокрутки на телефоне. При уменьшении движения виден финальный кадр. */}
            <video ref={vid} className="hero-video absolute inset-0 size-full object-cover" muted playsInline preload="auto" poster={video.poster} aria-hidden="true" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={video.end} alt={video.alt} width={1920} height={1080} loading="lazy" decoding="async" className="hero-video-end absolute inset-0 size-full object-cover" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <noscript><img src={video.end} alt="" aria-hidden="true" width={1920} height={1080} className="absolute inset-0 size-full object-cover" /></noscript>
          </>
        ) : assembly ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={assembly.base.src} srcSet={`${assembly.base.small} 960w, ${assembly.base.src} 1920w`} sizes="100vw" alt="" aria-hidden="true" width={1920} height={1080} loading="eager" fetchPriority="high" decoding="async" className="build-frame absolute inset-0 size-full object-cover" />
            {assembly.parts.map((part, k) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={k} src={assembly.final.src} srcSet={`${assembly.final.small} 960w, ${assembly.final.src} 1920w`} sizes="100vw" alt="" aria-hidden="true" width={1920} height={1080} loading="eager" decoding="async"
                className="build-frame build-part absolute inset-0 size-full object-cover"
                style={{ "--t": `clamp(0, calc((var(--q) - ${part.from}) / ${(part.to - part.from).toFixed(3)}), 1)`, "--dy": `${part.dy}%`, maskImage: maskUrl(part.points), WebkitMaskImage: maskUrl(part.points) } as React.CSSProperties} />
            ))}
            {/* В конце — финальное фото целиком: свет, тени и стыки масок сходятся в настоящий кадр */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={assembly.final.src} srcSet={`${assembly.final.small} 960w, ${assembly.final.src} 1920w`} sizes="100vw" alt={assembly.final.alt} width={1920} height={1080} loading="eager" decoding="async"
              className="build-frame absolute inset-0 size-full object-cover" style={{ opacity: "clamp(0, calc((var(--q) - .9) / .1), 1)" } as React.CSSProperties} />
          </>
        ) : frames && frames.length > 1 ? (
          // Кадр k проявляется поверх предыдущего в первые 40 % своего шага и держится до следующего; --q — доля после обложки (0…1)
          frames.map((f, k) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={f.src} src={f.src} srcSet={`${f.small} 960w, ${f.src} 1920w`} sizes="100vw" alt={k === frames.length - 1 ? f.alt : ""} aria-hidden={k === frames.length - 1 ? undefined : true}
              width={1920} height={1080} loading={k < 2 ? "eager" : "lazy"} decoding="async"
              className="build-frame absolute inset-0 size-full object-cover"
              style={k === 0 ? undefined : { opacity: `clamp(0, calc((var(--q) * ${frames.length - 1} - ${k - 1}) * 2.5), 1)` } as React.CSSProperties} />
          ))
        ) : (
          <div className="hero-build-photo absolute inset-0"><Img p={photo} eager wide sizes="100vw" /></div>
        )}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-scrim/80 via-scrim/20 to-scrim/0" aria-hidden="true" />

        <Container className="absolute inset-x-0 bottom-0 pb-16 text-on-photo md:pb-10">
          {/* Компактная динамическая строка текущего этапа ролика */}
          {steps.length > 0 && (
            <div className="relative mb-4 min-h-[2.75rem] border-b border-on-photo/20 pb-3 md:mb-5 md:min-h-[1.75rem]" aria-live="polite">
              {steps.map((s, i) => (
                <div key={s.n} className={`build-layer flex flex-col gap-1 md:flex-row md:items-baseline md:gap-4 ${step === i ? "is-on" : ""}`}>
                  <p className="caps shrink-0 text-on-photo/75">
                    {s.n} / {String(steps.length).padStart(2, "0")} · {s.title}
                  </p>
                  <p className="text-small text-on-photo/90">{s.text}</p>
                </div>
              ))}
            </div>
          )}
          {/* Статичный компактный блок: H1, оффер и CTA всегда видны при скролле */}
          <div>{children}</div>
        </Container>
        {/* Шкала прогресса по этапам ролика */}
        <ol aria-hidden="true" className="absolute top-[88px] right-[var(--page-pad-mobile)] flex gap-2 md:top-[104px] md:right-[var(--page-pad)]">
          {steps.map((s, k) => (
            <li key={s.n} className={`h-[2px] w-8 transition-colors duration-500 md:w-12 ${k <= step ? "bg-on-photo" : "bg-on-photo/30"}`} />
          ))}
        </ol>
      </div>
    </section>
  );
}
