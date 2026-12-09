const menuButton=document.querySelector(".menu-toggle");
const menuPanel=document.querySelector(".menu-panel");
const closeButton=document.querySelector(".menu-close");
const backdrop=document.querySelector("[data-menu-backdrop]");
function setMenuOpen(open){
  if(!menuButton||!menuPanel||!backdrop)return;
  menuButton.setAttribute("aria-expanded",String(open));
  menuButton.setAttribute("aria-label",open?"Закрыть меню":"Открыть меню");
  menuPanel.classList.toggle("is-open",open);
  menuPanel.setAttribute("aria-hidden",String(!open));
  menuPanel.inert=!open;
  backdrop.hidden=!open;
  requestAnimationFrame(()=>backdrop.classList.toggle("is-visible",open));
  document.body.classList.toggle("menu-open",open);
  if(open)closeButton?.focus();else menuButton.focus();
}
menuButton?.addEventListener("click",()=>setMenuOpen(menuButton.getAttribute("aria-expanded")!=="true"));
closeButton?.addEventListener("click",()=>setMenuOpen(false));
backdrop?.addEventListener("click",()=>setMenuOpen(false));
menuPanel?.addEventListener("click",event=>{if(event.target.closest("a"))setMenuOpen(false);});
document.addEventListener("keydown",event=>{if(event.key==="Escape"&&menuButton?.getAttribute("aria-expanded")==="true")setMenuOpen(false);});

const directionCarousel=document.querySelector("[data-direction-carousel]");
const directionTrack=directionCarousel?.querySelector("[data-direction-track]");
const directionDots=[...directionCarousel?.querySelectorAll("[data-direction-index]")||[]];
const directionSlides=[...directionTrack?.querySelectorAll(".direction-card")||[]];

function showDirection(index,behavior="smooth"){
  if(!directionTrack||!directionSlides[index])return;
  directionTrack.scrollTo({left:directionSlides[index].offsetLeft-directionTrack.offsetLeft,behavior});
}
directionDots.forEach(dot=>{
  dot.addEventListener("click",()=>showDirection(Number(dot.dataset.directionIndex)));
});

let directionScrollFrame=0;
directionTrack?.addEventListener("scroll",()=>{
  cancelAnimationFrame(directionScrollFrame);
  directionScrollFrame=requestAnimationFrame(()=>{
    if(!directionTrack||!directionSlides.length)return;
    const trackCenter=directionTrack.scrollLeft+directionTrack.clientWidth/2;
    let activeIndex=0;
    directionSlides.forEach((slide,index)=>{
      const slideCenter=slide.offsetLeft+slide.offsetWidth/2;
      if(Math.abs(slideCenter-trackCenter)<Math.abs(directionSlides[activeIndex].offsetLeft+directionSlides[activeIndex].offsetWidth/2-trackCenter)){
        activeIndex=index;
      }
    });
    directionDots.forEach((dot,index)=>{
      const active=index===activeIndex;
      dot.classList.toggle("is-active",active);
      dot.setAttribute("aria-pressed",String(active));
    });
  });
});

function showDirectionFromHash(){
  const targetIndex=directionSlides.findIndex(slide=>slide.id===window.location.hash.slice(1));
  if(targetIndex>=0)showDirection(targetIndex,"auto");
}
window.addEventListener("hashchange",showDirectionFromHash);
showDirectionFromHash();
