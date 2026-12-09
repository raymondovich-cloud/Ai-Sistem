(() => {
  const canvas = document.querySelector("#system-globe");
  if (!canvas) return;

  const context = canvas.getContext("2d", { alpha: true });
  const stage = canvas.closest(".globe-stage");
  if (!context) return;

  const nodes = [
    { id: "developer", name: "AI Developer", detail: "Разработка и работа с кодом", category: "AI AGENT / CONCEPT", lat: 18, lon: -38, kind: "agent" },
    { id: "analyst", name: "AI Analyst", detail: "Анализ информации и данных", category: "AI AGENT / CONCEPT", lat: 42, lon: 34, kind: "agent" },
    { id: "assistant", name: "AI Assistant", detail: "Помощь в повседневных задачах", category: "AI AGENT / CONCEPT", lat: -12, lon: 12, kind: "agent" },
    { id: "researcher", name: "AI Researcher", detail: "Поиск и исследование информации", category: "AI AGENT / CONCEPT", lat: -38, lon: -48, kind: "agent" },
    { id: "manager", name: "AI Manager", detail: "Координация процессов и задач", category: "AI AGENT / CONCEPT", lat: 8, lon: 78, kind: "agent" },
    { id: "chatgpt", name: "ChatGPT", detail: "Пример внешней AI-платформы", category: "MODEL / PLATFORM EXAMPLE", lat: 54, lon: -112, kind: "model" },
    { id: "claude", name: "Claude", detail: "Пример внешней AI-платформы", category: "MODEL / PLATFORM EXAMPLE", lat: -4, lon: 145, kind: "model" },
    { id: "gemini", name: "Gemini", detail: "Пример внешней AI-платформы", category: "MODEL / PLATFORM EXAMPLE", lat: -56, lon: 95, kind: "model" },
    { id: "codex", name: "Codex", detail: "Пример инструмента для разработки", category: "CODING AGENT / TOOL EXAMPLE", lat: 28, lon: 158, kind: "tool" }
  ];

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const buttons = [...document.querySelectorAll("[data-node]")];
  const title = document.querySelector("#node-title");
  const description = document.querySelector("#node-description");
  const category = document.querySelector("#node-category");
  let width = 0;
  let height = 0;
  let pixelRatio = 1;
  let rotation = -0.35;
  let frame = 0;
  let pointer = null;
  let activeId = "developer";
  let projected = [];

  const radians = value => value * Math.PI / 180;
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

  function selectNode(node) {
    if (!node) return;
    activeId = node.id;
    title.textContent = node.name;
    description.textContent = node.detail;
    category.textContent = node.category;
    buttons.forEach(button => {
      const active = button.dataset.node === node.id;
      button.classList.toggle("is-active", active);
      if (active) button.setAttribute("aria-pressed", "true");
      else button.setAttribute("aria-pressed", "false");
    });
  }

  function resize() {
    const rect = canvas.getBoundingClientRect();
    width = Math.max(1, rect.width);
    height = Math.max(1, rect.height);
    pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    draw();
    if (stage) stage.classList.add("globe-ready");
  }

  function project(lat, lon, cx, cy, radius) {
    const latitude = radians(lat);
    const longitude = radians(lon) + rotation;
    const x = Math.cos(latitude) * Math.sin(longitude);
    const y = Math.sin(latitude);
    const z = Math.cos(latitude) * Math.cos(longitude);
    return { x: cx + x * radius, y: cy - y * radius, z };
  }

  function drawBackground() {
    const glow = context.createRadialGradient(width * .76, height * .48, 5, width * .76, height * .48, Math.max(width, height) * .72);
    glow.addColorStop(0, "rgba(133, 99, 60, .12)");
    glow.addColorStop(.55, "rgba(54, 43, 31, .06)");
    glow.addColorStop(1, "rgba(9, 9, 8, 0)");
    context.fillStyle = glow;
    context.fillRect(0, 0, width, height);

    for (let i = 0; i < 75; i += 1) {
      const x = ((i * 127.1) % 997) / 997 * width;
      const y = ((i * 311.7) % 991) / 991 * height;
      const alpha = (.12 + ((i * 17) % 7) * .035) * Math.max(.12, Math.min(1, (x / width - .12) * 1.8));
      context.fillStyle = "rgba(211, 190, 157," + alpha + ")";
      context.beginPath();
      context.arc(x, y, i % 9 === 0 ? 1.15 : .55, 0, Math.PI * 2);
      context.fill();
    }
  }

  function drawSphere(cx, cy, radius) {
    const atmosphere = context.createRadialGradient(cx, cy, radius * .76, cx, cy, radius * 1.22);
    atmosphere.addColorStop(0, "rgba(190, 150, 95, .012)");
    atmosphere.addColorStop(.72, "rgba(190, 150, 95, .075)");
    atmosphere.addColorStop(1, "rgba(190, 150, 95, 0)");
    context.fillStyle = atmosphere;
    context.beginPath();
    context.arc(cx, cy, radius * 1.22, 0, Math.PI * 2);
    context.fill();

    const sphere = context.createRadialGradient(cx - radius * .32, cy - radius * .4, radius * .04, cx + radius * .16, cy + radius * .12, radius * 1.18);
    sphere.addColorStop(0, "#5b4935");
    sphere.addColorStop(.38, "#30271e");
    sphere.addColorStop(.78, "#171512");
    sphere.addColorStop(1, "#0b0a09");
    context.fillStyle = sphere;
    context.beginPath();
    context.arc(cx, cy, radius, 0, Math.PI * 2);
    context.fill();

    context.save();
    context.beginPath();
    context.arc(cx, cy, radius, 0, Math.PI * 2);
    context.clip();

    const light = context.createLinearGradient(cx - radius, cy - radius, cx + radius, cy + radius);
    light.addColorStop(0, "rgba(224, 197, 151, .14)");
    light.addColorStop(.5, "rgba(145, 112, 72, .025)");
    light.addColorStop(1, "rgba(0, 0, 0, .3)");
    context.fillStyle = light;
    context.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);

    context.lineWidth = .75;
    context.strokeStyle = "rgba(204, 179, 139, .18)";
    for (let latitude = -60; latitude <= 60; latitude += 30) {
      const y = cy - Math.sin(radians(latitude)) * radius;
      const rx = Math.cos(radians(latitude)) * radius;
      context.beginPath();
      context.ellipse(cx, y, rx, Math.max(5, radius * .045), 0, 0, Math.PI * 2);
      context.stroke();
    }
    for (let longitude = -150; longitude < 180; longitude += 30) {
      const points = [];
      for (let latitude = -90; latitude <= 90; latitude += 4) {
        const point = project(latitude, longitude, cx, cy, radius);
        points.push(point);
      }
      context.beginPath();
      points.forEach((point, index) => {
        if (index === 0) context.moveTo(point.x, point.y);
        else context.lineTo(point.x, point.y);
      });
      context.stroke();
    }

    const shade = context.createLinearGradient(cx - radius, cy, cx + radius, cy);
    shade.addColorStop(0, "rgba(4, 4, 4, .02)");
    shade.addColorStop(.65, "rgba(4, 4, 4, .14)");
    shade.addColorStop(1, "rgba(3, 3, 3, .56)");
    context.fillStyle = shade;
    context.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
    context.restore();

    context.strokeStyle = "rgba(204, 174, 125, .42)";
    context.lineWidth = 1;
    context.shadowBlur = 25;
    context.shadowColor = "rgba(174, 128, 77, .46)";
    context.beginPath();
    context.arc(cx, cy, radius, 0, Math.PI * 2);
    context.stroke();
    context.shadowBlur = 0;
  }

  function drawNodes(cx, cy, radius) {
    projected = nodes.map(node => ({ ...node, point: project(node.lat, node.lon, cx, cy, radius) }))
      .filter(node => node.point.z > -.14)
      .sort((a, b) => a.point.z - b.point.z);

    const visible = projected.filter(node => node.point.z > .05);
    context.lineWidth = .8;
    visible.forEach((node, index) => {
      const nearest = visible
        .filter(other => other.id !== node.id)
        .map(other => ({ other, distance: Math.hypot(node.point.x - other.point.x, node.point.y - other.point.y) }))
        .filter(item => item.distance < radius * .83)
        .sort((a, b) => a.distance - b.distance)
        .slice(0, 2);
      nearest.forEach(({ other }) => {
        context.strokeStyle = "rgba(197, 166, 120, .15)";
        context.beginPath();
        context.moveTo(node.point.x, node.point.y);
        context.lineTo(other.point.x, other.point.y);
        context.stroke();
      });
    });

    projected.forEach(node => {
      const { x, y, z } = node.point;
      const selected = node.id === activeId;
      const near = pointer && Math.hypot(pointer.x - x, pointer.y - y) < 22;
      const size = (node.kind === "agent" ? 3.2 : 2.5) * (.75 + Math.max(0, z) * .35);
      const color = node.kind === "agent" ? "#d8c29a" : node.kind === "tool" ? "#c58a55" : "#b7a58d";

      context.globalAlpha = clamp(.35 + z * .7, .18, 1);
      context.fillStyle = color;
      context.shadowBlur = selected || near ? 19 : 10;
      context.shadowColor = color;
      context.beginPath();
      context.arc(x, y, selected || near ? size * 1.5 : size, 0, Math.PI * 2);
      context.fill();
      context.shadowBlur = 0;

      if ((selected || near || width > 620) && z > .18) {
        const label = node.name;
        context.font = (selected ? "600 10px" : "500 9px") + ' ui-sans-serif, system-ui, sans-serif';
        context.textAlign = x > cx ? "left" : "right";
        context.fillStyle = selected ? "#f1eee7" : "rgba(211, 197, 174, .78)";
        context.fillText(label, x + (x > cx ? 9 : -9), y - 8);
      }
      context.globalAlpha = 1;
    });

    context.shadowBlur = 0;
  }

  function draw() {
    if (!context || !width || !height) return;
    context.clearRect(0, 0, width, height);
    drawBackground();

    const radius = Math.min(width * .53, height * .94, 720);
    const cx = width * .79;
    const cy = height * .5;
    drawSphere(cx, cy, radius);
    drawNodes(cx, cy, radius);

    const selected = projected.find(node => node.id === activeId);
    if (selected && selected.point.z > .05) {
      context.strokeStyle = "rgba(205, 160, 102, .78)";
      context.lineWidth = 1;
      context.beginPath();
      context.arc(selected.point.x, selected.point.y, 8 + Math.sin(frame * .06) * 1.5, 0, Math.PI * 2);
      context.stroke();
    }
  }

  function animate() {
    if (!reducedMotion.matches) {
      rotation += .0017;
      frame += 1;
    }
    draw();
    if (!reducedMotion.matches) requestAnimationFrame(animate);
  }

  function findNearest(x, y) {
    return projected
      .map(node => ({ node, distance: Math.hypot(node.point.x - x, node.point.y - y) }))
      .filter(item => item.distance < 24 && item.node.point.z > -.05)
      .sort((a, b) => a.distance - b.distance)[0]?.node;
  }

  canvas.addEventListener("pointermove", event => {
    const rect = canvas.getBoundingClientRect();
    pointer = { x: event.clientX - rect.left, y: event.clientY - rect.top };
    const node = findNearest(pointer.x, pointer.y);
    if (node) selectNode(node);
    canvas.style.cursor = node ? "pointer" : "default";
    if (reducedMotion.matches) draw();
  });

  canvas.addEventListener("pointerleave", () => {
    pointer = null;
    canvas.style.cursor = "default";
    if (reducedMotion.matches) draw();
  });

  buttons.forEach(button => {
    button.setAttribute("aria-pressed", button.dataset.node === activeId ? "true" : "false");
    button.addEventListener("click", () => {
      const node = nodes.find(item => item.id === button.dataset.node);
      selectNode(node);
      if (node) {
        const rect = canvas.getBoundingClientRect();
        pointer = null;
        if (reducedMotion.matches) draw();
      }
    });
  });

  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();
  if (reducedMotion.matches) draw();
  else requestAnimationFrame(animate);
})();
