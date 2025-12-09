// CONFIGURACIÓN DE CREDENCIALES
const validCredentials = {
  Adrian: "Adrian123",
  Yassin: "Yassin123",
  Moha: "Moha123",
  Paco: "Paco123",
};

// CONFIGURACIÓN DE PERSONAS DEL PISO
const personas = ["Adrian", "Yassin", "Moha", "Paco"];

// LISTA DE PRODUCTOS A COMPRAR
const productosBase = [
  "Papel de cocina",
  "Esponjas",
  "Bolsas de basura",
  "Papel higiénico",
  "Lejía",
  "Jabón de manos",
  "Limpia cristales",
  "Lavavajillas",
  "Ambientador",
];

// Estado de la aplicación
let state = {
  products: [],
};

// Plan semanal (según la tabla enviada)
const schedule = {
  Yassin: ["salon", "basura y trapos", "baño", "cocina"],
  Moha: ["basura, trapos", "baño", "cocina", "salon"],
  Adrian: ["baño", "cocina", "salon", "basura , trapos"],
  Paco: ["cocina", "salon", "basura , trapos", "baño"],
};

// Baseline Monday that represents week 1 in the rotation (so 2025-12-01 = semana 1)
const BASELINE_MONDAY = new Date("2025-12-01T00:00:00");

function getCurrentWeekIndex() {
  const now = new Date();
  const msPerWeek = 7 * 24 * 60 * 60 * 1000;
  const weeksSince = Math.floor((now - BASELINE_MONDAY) / msPerWeek);
  const idx = ((weeksSince % 4) + 4) % 4; // 0..3
  return idx;
}

// Renderiza la tabla semanal
function renderSchedule() {
  const table = document.getElementById("scheduleTable");
  if (!table) return;

  const weekIdx = getCurrentWeekIndex();
  document.getElementById("currentWeekNumber").textContent = weekIdx + 1;

  // Header
  let html =
    "<thead><tr><th>Persona</th><th>Semana 1</th><th>Semana 2</th><th>Semana 3</th><th>Semana 4</th></tr></thead><tbody>";

  personas.forEach((name) => {
    const weeks = schedule[name] || ["-", "-", "-", "-"];
    html += `<tr class="schedule-row"><td class="person-name">${name}</td>`;
    weeks.forEach((task, i) => {
      const cls = i === weekIdx ? "current-week-cell" : "";
      html += `<td class="week-cell ${cls}">${task}</td>`;
    });
    html += "</tr>";
  });

  html += "</tbody>";
  table.innerHTML = html;
}

// Auto-update: re-render at next midnight so the week change on Monday is reflected without reload
function scheduleAutoUpdate() {
  const now = new Date();
  // millis until next midnight
  const next = new Date(now);
  next.setHours(24, 0, 5, 0); // a few seconds after midnight
  const ms = next - now;
  setTimeout(() => {
    renderSchedule();
    scheduleAutoUpdate();
  }, ms);
}

// Cargar estado
function loadState() {
  const saved = localStorage.getItem("pisoState");
  if (saved) {
    state = JSON.parse(saved);
  }
  // Inicializar productos si no existen
  if (!state.products || state.products.length === 0) {
    state.products = productosBase.map((name) => ({
      name: name,
      needed: false,
      assignedTo: "",
      turnIndex: 0,
    }));
    saveState();
  }
}

// Guardar estado
function saveState() {
  localStorage.setItem("pisoState", JSON.stringify(state));
}

// Login
function login() {
  const username = document.getElementById("username").value;
  const password = document.getElementById("password").value;
  const errorMsg = document.getElementById("errorMessage");

  if (validCredentials[username] && validCredentials[username] === password) {
    document.getElementById("loginScreen").style.display = "none";
    document.getElementById("appScreen").style.display = "block";
    errorMsg.classList.add("hidden");
    loadState();
    renderProducts();
    renderSchedule();
  } else {
    errorMsg.classList.remove("hidden");
  }
}

// Logout
function logout() {
  document.getElementById("loginScreen").style.display = "block";
  document.getElementById("appScreen").style.display = "none";
  document.getElementById("username").value = "";
  document.getElementById("password").value = "";
}

// Cambiar de pestaña
function switchTab(tabName) {
  document
    .querySelectorAll(".tab")
    .forEach((tab) => tab.classList.remove("active"));
  document
    .querySelectorAll(".section")
    .forEach((section) => section.classList.remove("active"));

  event.target.classList.add("active");
  document.getElementById(tabName).classList.add("active");
}

// Renderizar productos
function renderProducts() {
  const container = document.getElementById("productList");
  container.innerHTML = "";

  state.products.forEach((product, index) => {
    if (typeof product.turnIndex !== "number") {
      product.turnIndex = 0;
    }
    const statusLabel = product.needed
      ? "⚠️ Necesario comprar"
      : "✅ Disponible";
    const assignedLabel = product.assignedTo
      ? ` — ${product.assignedTo}`
      : "";
    const productItem = document.createElement("div");
    productItem.className = "task-item";
    productItem.style.background = product.needed ? "#fff3cd" : "#f8f9fa";
    productItem.innerHTML = `
                <div class="task-info">
                    <div class="task-name">${product.name}</div>
                    <div class="task-assigned">${statusLabel}${assignedLabel}</div>
                    <div class="product-turns">
                        <div class="product-turns__header">
                            <span>Turno de compra individual</span>
                            <button class="btn small ghost" onclick="nextProductTurn(${index})">Siguiente turno</button>
                        </div>
                        <div class="turn-order mini">
                            ${personas
                              .map(
                                (persona, personaIndex) => `
                                    <div class="person-card ${
                                      personaIndex === product.turnIndex
                                        ? "current"
                                        : ""
                                    }" onclick="setProductTurn(${index}, ${personaIndex})">
                                        <div class="name">${persona}</div>
                                        <div class="badge">${
                                          personaIndex === product.turnIndex
                                            ? "LE TOCA"
                                            : `Posición ${personaIndex + 1}`
                                        }</div>
                                    </div>
                                `
                              )
                              .join("")}
                        </div>
                    </div>
                </div>
                <input type="checkbox" ${
                  product.needed ? "checked" : ""
                } onchange="toggleProduct(${index})">
        `;
    container.appendChild(productItem);
  });
}

// Marcar/desmarcar producto
function toggleProduct(index) {
  state.products[index].needed = !state.products[index].needed;
  saveState();
  renderProducts();
}

function nextProductTurn(productIndex) {
  const p = state.products[productIndex];
  if (!p) return;
  const nextIdx = (p.turnIndex + 1) % personas.length;
  p.turnIndex = nextIdx;
  p.assignedTo = personas[nextIdx];
  saveState();
  renderProducts();
}

function setProductTurn(productIndex, personaIndex) {
  const p = state.products[productIndex];
  if (!p) return;
  p.turnIndex = personaIndex;
  p.assignedTo = personas[personaIndex] || "";
  saveState();
  renderProducts();
}

// NOTE: Tareas del piso eliminadas por petición del usuario.

// Inicializar
loadState();
renderSchedule();
scheduleAutoUpdate();
