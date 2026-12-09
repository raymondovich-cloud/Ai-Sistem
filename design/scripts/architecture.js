(() => {
 const data={
  core:{kicker:"SYSTEM LAYER / 00",title:"Центральная система",copy:"Предполагаемый координационный слой: принимает задачу, определяет необходимую последовательность действий и объединяет результаты."},
  developer:{kicker:"SPECIALIZED ROLE / 01",title:"Разработка",copy:"Концептуальная роль для задач программирования: анализ требований, помощь с кодом, проверка решений и сопровождение разработки."},
  analyst:{kicker:"SPECIALIZED ROLE / 02",title:"Аналитика",copy:"Концептуальная роль для работы с данными и информацией: структурирование, сопоставление, выявление закономерностей и подготовка выводов."},
  researcher:{kicker:"SPECIALIZED ROLE / 03",title:"Исследования",copy:"Концептуальная роль для изучения предметной области: формирование вопросов, сбор источников, проверка фактов и сведение результатов."},
  manager:{kicker:"SPECIALIZED ROLE / 04",title:"Координация",copy:"Концептуальная роль для организации процесса: декомпозиция задачи, последовательность этапов, контроль контекста и сбор итогового результата."}
 };
 const buttons=[...document.querySelectorAll("[data-architecture-node]")];
 const kicker=document.querySelector("#detail-kicker"),title=document.querySelector("#detail-title"),copy=document.querySelector("#detail-copy");
 function selectNode(id){const item=data[id];if(!item||!kicker||!title||!copy)return;kicker.textContent=item.kicker;title.textContent=item.title;copy.textContent=item.copy;buttons.forEach(button=>{const active=button.dataset.architectureNode===id;button.classList.toggle("is-selected",active);button.setAttribute("aria-pressed",active?"true":"false")})}
 buttons.forEach(button=>button.addEventListener("click",()=>selectNode(button.dataset.architectureNode)));
 const menuButton=document.querySelector(".menu-toggle"),menu=document.querySelector(".main-nav");
 if(menuButton&&menu){menuButton.addEventListener("click",()=>{const expanded=menuButton.getAttribute("aria-expanded")==="true";menuButton.setAttribute("aria-expanded",expanded?"false":"true");menuButton.setAttribute("aria-label",expanded?"Открыть меню":"Закрыть меню");menu.classList.toggle("is-open",!expanded)});menu.querySelectorAll("a").forEach(link=>link.addEventListener("click",()=>{menuButton.setAttribute("aria-expanded","false");menuButton.setAttribute("aria-label","Открыть меню");menu.classList.remove("is-open")}))}
})();