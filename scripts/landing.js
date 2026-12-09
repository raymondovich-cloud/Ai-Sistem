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


// Animated market strip: canvas-only, visibility-aware and battery-conscious.
(function initMarketStrip(){
  const strip=document.querySelector(".market-strip");
  const canvas=strip?.querySelector("[data-market-strip]");
  if(!strip||!canvas)return;

  const ctx=canvas.getContext("2d");
  if(!ctx)return;

  // Theme colors can be adjusted here without changing the animation.
  const COLORS={
    background:"#07080a",
    bullish:"#f4f4f5",
    bearish:"#07080a",
    glow:"rgba(255,255,255,.5)",
    wave:"rgba(255,255,255,.16)"
  };

  const CELL=20;
  const HEIGHT=120;
  const SPEED=58;
  const PERIOD=1000;
  const CODE="if(buy){long()}else{short()} risk<=2%; sl=atr*1.5; tp=sl*2; 0101 ";
  const WORDS="СИГНАЛЫ  AI-ЭКСПЕРТЫ  КРИПТОАНАЛИТИКА  КООРДИНАЦИЯ ЗАДАЧ  ";
  const motionQuery=window.matchMedia("(prefers-reduced-motion: reduce)");

  let width=0;
  let dpr=1;
  let animationId=0;
  let elapsed=0;
  let lastFrame=0;
  let isVisible=false;
  let isTabActive=!document.hidden;
  let reduceMotion=motionQuery.matches;
  let disposed=false;

  function hash(n){
    const x=Math.sin(n*127.1+311.7)*43758.5453;
    return x-Math.floor(x);
  }

  function price(i){
    return Math.sin(i*.045)*3.2+Math.sin(i*.13+1)*1.9+Math.sin(i*.31)*.9+(hash(i)-.5)*1.5;
  }

  function yForPrice(value){
    return HEIGHT/2-value*8.5;
  }

  function smooth(a,b,x){
    const t=Math.min(1,Math.max(0,(x-a)/(b-a)));
    return t*t*(3-2*t);
  }

  function weights(worldX){
    const u=((worldX/PERIOD)%3+3)%3;
    const result=[];
    for(let j=0;j<3;j++){
      let distance=Math.abs(u-(j+.5));
      distance=Math.min(distance,3-distance);
      result[j]=1-smooth(.3,.7,distance);
    }
    return result;
  }

  function gray(level){
    const value=Math.round(Math.min(255,level));
    return "rgb("+value+","+value+","+Math.min(255,value+2)+")";
  }

  function charAt(text,index){
    return text.charAt(((index%text.length)+text.length)%text.length);
  }

  function draw(offset,time){
    ctx.clearRect(0,0,width,HEIGHT);
    const background=ctx.createLinearGradient(0,0,0,HEIGHT);
    background.addColorStop(0,"#0a0b0e");
    background.addColorStop(1,COLORS.background);
    ctx.fillStyle=background;
    ctx.fillRect(0,0,width,HEIGHT);
    ctx.textAlign="center";
    ctx.textBaseline="middle";

    const scan=((time*210)%(width+400))-200;
    const firstCell=Math.floor(offset/CELL);
    const cellCount=Math.ceil(width/CELL)+2;
    let previousX=null;
    let previousY=0;

    for(let cell=firstCell;cell<firstCell+cellCount;cell++){
      const screenX=cell*CELL-offset+CELL/2;
      const worldX=cell*CELL;
      const blend=weights(worldX);
      const beam=Math.exp(-Math.pow((screenX-scan)/70,2));

      const open=price(cell);
      const close=price(cell+1)+(hash(cell+9)-.5)*1.6+Math.sin(time*2.4+cell*.9)*.3;
      const high=Math.max(open,close)+hash(cell+3)*.9;
      const low=Math.min(open,close)-hash(cell+5)*.9;
      const bullish=close>=open;
      const openY=yForPrice(open);
      const closeY=yForPrice(close);
      const middle=(openY+closeY)/2;

      if(previousX!==null&&blend[0]>.02){
        ctx.globalAlpha=.35*blend[0];
        ctx.strokeStyle=gray(150+105*beam);
        ctx.lineWidth=1;
        ctx.beginPath();
        ctx.moveTo(previousX,previousY);
        ctx.lineTo(screenX,closeY);
        ctx.stroke();
      }
      previousX=screenX;
      previousY=closeY;

      if(blend[0]>.01){
        ctx.globalAlpha=blend[0];
        const luminance=105+120*beam;
        const candleColor=bullish?COLORS.bullish:gray(luminance);
        ctx.strokeStyle=candleColor;
        ctx.fillStyle=candleColor;
        ctx.lineWidth=1.5;
        ctx.beginPath();
        ctx.moveTo(screenX,yForPrice(high));
        ctx.lineTo(screenX,yForPrice(low));
        ctx.stroke();

        const bodyHeight=Math.max(3,Math.abs(openY-closeY));
        const bodyY=middle-bodyHeight/2;
        if(bullish){
          ctx.shadowColor="rgba(255,255,255,.45)";
          ctx.shadowBlur=6+10*beam;
          ctx.fillRect(screenX-5.5,bodyY,11,bodyHeight);
          ctx.shadowBlur=0;
        }else{
          ctx.fillStyle=COLORS.bearish;
          ctx.fillRect(screenX-5.5,bodyY,11,bodyHeight);
          ctx.strokeRect(screenX-5.5,bodyY,11,bodyHeight);
        }
      }

      if(blend[1]>.01){
        const character=charAt(CODE,cell);
        if(character!==" "){
          ctx.globalAlpha=blend[1];
          ctx.font="600 17px ui-monospace,Menlo,Consolas,monospace";
          ctx.fillStyle=gray((bullish?200:115)+55*beam);
          ctx.fillText(character,screenX,middle);
        }
      }

      if(blend[2]>.01){
        const character=charAt(WORDS,cell);
        if(character!==" "){
          const wordY=middle+(HEIGHT/2-middle)*.92*blend[2]+Math.sin(time*2.6+cell*.45)*3;
          ctx.globalAlpha=blend[2];
          ctx.font="700 18px ui-monospace,Menlo,Consolas,monospace";
          ctx.shadowColor=COLORS.glow;
          ctx.shadowBlur=4+12*beam;
          ctx.fillStyle=gray(225+30*beam);
          ctx.fillText(character,screenX,wordY);
          ctx.shadowBlur=0;
        }
      }
    }

    // A restrained light wave travels along the upper edge of the strip.
    const wave=ctx.createLinearGradient(scan-130,0,scan+130,0);
    wave.addColorStop(0,"rgba(255,255,255,0)");
    wave.addColorStop(.5,COLORS.wave);
    wave.addColorStop(1,"rgba(255,255,255,0)");
    ctx.globalAlpha=1;
    ctx.fillStyle=wave;
    ctx.fillRect(0,5,width,1);
    ctx.globalAlpha=1;
  }

  function resize(){
    const bounds=strip.getBoundingClientRect();
    width=Math.max(1,bounds.width);
    dpr=Math.min(window.devicePixelRatio||1,2);
    canvas.width=Math.round(width*dpr);
    canvas.height=Math.round(HEIGHT*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    draw(reduceMotion?0:elapsed*SPEED,reduceMotion?0:elapsed);
  }

  function shouldAnimate(){
    return !disposed&&isVisible&&isTabActive&&!reduceMotion;
  }

  function stop(){
    if(animationId){
      cancelAnimationFrame(animationId);
      animationId=0;
    }
    lastFrame=0;
  }

  function frame(now){
    if(!shouldAnimate()){
      stop();
      return;
    }
    if(!lastFrame)lastFrame=now;
    elapsed+=(now-lastFrame)/1000;
    lastFrame=now;
    draw(elapsed*SPEED,elapsed);
    animationId=requestAnimationFrame(frame);
  }

  function syncAnimation(){
    if(shouldAnimate()){
      if(!animationId)animationId=requestAnimationFrame(frame);
    }else{
      stop();
      if(reduceMotion)draw(0,0);
    }
  }

  function onVisibilityChange(){
    isTabActive=!document.hidden;
    syncAnimation();
  }

  function onMotionChange(event){
    reduceMotion=event.matches;
    syncAnimation();
  }

  const intersectionObserver=typeof IntersectionObserver!=="undefined"
    ?new IntersectionObserver(entries=>{
      const entry=entries[0];
      isVisible=Boolean(entry&&entry.isIntersecting);
      syncAnimation();
    },{threshold:0})
    :null;

  const resizeObserver=typeof ResizeObserver!=="undefined"
    ?new ResizeObserver(resize)
    :null;

  function cleanup(){
    if(disposed)return;
    disposed=true;
    stop();
    intersectionObserver?.disconnect();
    resizeObserver?.disconnect();
    window.removeEventListener("resize",resize);
    window.removeEventListener("orientationchange",resize);
    document.removeEventListener("visibilitychange",onVisibilityChange);
    window.removeEventListener("pagehide",cleanup);
    if(motionQuery.removeEventListener)motionQuery.removeEventListener("change",onMotionChange);
    else motionQuery.removeListener?.(onMotionChange);
  }

  intersectionObserver?.observe(strip);
  resizeObserver?.observe(strip);
  window.addEventListener("resize",resize,{passive:true});
  window.addEventListener("orientationchange",resize,{passive:true});
  document.addEventListener("visibilitychange",onVisibilityChange);
  window.addEventListener("pagehide",cleanup,{once:true});
  if(motionQuery.addEventListener)motionQuery.addEventListener("change",onMotionChange);
  else motionQuery.addListener?.(onMotionChange);

  if(!intersectionObserver)isVisible=true;
  resize();
  syncAnimation();
})();
