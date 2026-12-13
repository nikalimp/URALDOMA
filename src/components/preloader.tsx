import { Logo } from "@/components/logo";

// Прелоадер (03-design §11): знак URALDOMA полупрозрачный, заливка слева направо, затем экран уходит.
// Показывается, только если скрипт в <head> поставил html[data-preload] — первый заход за сессию, не бот,
// без «уменьшить движение». Ничего не грузит и не прячет контент: страница под ним уже в HTML.
export function Preloader() {
  return (
    <div className="preloader" aria-hidden="true">
      <div className="relative w-[min(78vw,720px)]">
        <Logo className="h-auto w-full opacity-15" />
        <div className="preloader-fill absolute inset-0"><Logo className="h-auto w-full" /></div>
      </div>
    </div>
  );
}

// На широком экране ждём загрузки и декодирования hero-видео (событие hero-video-ready):
// заливка логотипа идёт по реальному прогрессу (--pl-p 0…1), прокрутка заблокирована до готовности ролика.
// Предохранитель 30 с — на случай обрыва сети. На внутренних страницах — только первый заход за сессию (2.4 с).
export const preloaderScript = `(function(){try{var d=document.documentElement;if(matchMedia('(max-width: 767px), (prefers-reduced-motion: reduce)').matches||/bot|crawl|spider|lighthouse|yandex|google/i.test(navigator.userAgent))return;var isHome=location.pathname==='/'||location.pathname==='/index.html';var seen=!!sessionStorage.getItem('pl');if(!isHome&&seen)return;sessionStorage.setItem('pl','1');var done=false,minOk=false,vidOk=!isHome;var hide=function(){if(done)return;done=true;d.style.setProperty('--pl-p','1');d.setAttribute('data-preload','out');setTimeout(function(){d.removeAttribute('data-preload');d.style.removeProperty('--pl-p')},550)};var tryHide=function(){if(minOk&&vidOk)setTimeout(hide,180)};if(isHome){d.style.setProperty('--pl-p','0.04');d.setAttribute('data-preload','video');addEventListener('hero-video-ready',function(){vidOk=true;d.style.setProperty('--pl-p','1');tryHide()},{once:true});setTimeout(function(){minOk=true;if(!document.querySelector('.hero-video'))vidOk=true;tryHide()},seen?450:1100);setTimeout(hide,30000)}else{d.setAttribute('data-preload','');setTimeout(hide,2400)}}catch(e){}})()`;
