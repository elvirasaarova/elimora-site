(()=>{
 if(!('IntersectionObserver' in window)||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const targets=document.querySelectorAll('.capability-stage,.profile-showroom,.world-preview,.service-deliverables,.elimora-proof');
 const observer=new IntersectionObserver(entries=>{for(const entry of entries){if(entry.isIntersecting){entry.target.classList.add('is-visible');observer.unobserve(entry.target)}}},{threshold:.08,rootMargin:'0px 0px -35px 0px'});
 targets.forEach(el=>{el.classList.add('editorial-reveal');observer.observe(el)});
})();
(()=>{if(!('IntersectionObserver' in window)||matchMedia('(prefers-reduced-motion: reduce)').matches)return;const sections=document.querySelectorAll('.home-main .material-lab,.home-main .process-lab,.home-main .world-preview');const observer=new IntersectionObserver(entries=>{for(const entry of entries)if(entry.isIntersecting){entry.target.classList.add('scene-entered');observer.unobserve(entry.target)}},{threshold:.1});sections.forEach(section=>observer.observe(section))})();
