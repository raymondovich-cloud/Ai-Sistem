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
  if(open)closeButton?.focus();
  else menuButton.focus();
}

menuButton?.addEventListener("click",()=>setMenuOpen(menuButton.getAttribute("aria-expanded")!=="true"));
closeButton?.addEventListener("click",()=>setMenuOpen(false));
backdrop?.addEventListener("click",()=>setMenuOpen(false));
menuPanel?.addEventListener("click",event=>{
  if(event.target.closest("a[href^='#']"))setMenuOpen(false);
});
document.addEventListener("keydown",event=>{
  if(event.key==="Escape"&&menuButton?.getAttribute("aria-expanded")==="true")setMenuOpen(false);
});
