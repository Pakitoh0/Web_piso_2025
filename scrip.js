// CONFIGURACIÓN DE CREDENCIALES
const validCredentials = {
    'Adrian': 'Adrian123',
    'Yassin': 'Yassin123',
    'Moha': 'Moha123',
    'Paco': 'Paco123'
};

// CONFIGURACIÓN DE PERSONAS DEL PISO
const personas = ['Adrian', 'Yassin', 'Moha', 'Paco'];

// LISTA DE PRODUCTOS A COMPRAR
const productosBase = [
    'Papel de cocina',
    'Esponjas',
    'Bolsas de basura',
    'Papel higiénico',
    'Lejía',
    'Jabón de manos',
    'Limpiatodo / Limpia cristales',
    'Lavavajillas',
    'Ambientador'
];

// Estado de la aplicación
let state = {
    currentTurn: 0,
    tasks: [],
    products: []
};

// Cargar estado
function loadState() {
    const saved = localStorage.getItem('pisoState');
    if (saved) {
        state = JSON.parse(saved);
    }
    // Inicializar productos si no existen
    if (!state.products || state.products.length === 0) {
        state.products = productosBase.map(name => ({
            name: name,
            needed: false
        }));
        saveState();
    }
}

// Guardar estado
function saveState() {
    localStorage.setItem('pisoState', JSON.stringify(state));
}

// Login
function login() {
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const errorMsg = document.getElementById('errorMessage');

    if (validCredentials[username] && validCredentials[username] === password) {
        document.getElementById('loginScreen').style.display = 'none';
        document.getElementById('appScreen').style.display = 'block';
        errorMsg.classList.add('hidden');
        loadState();
        renderTurnOrder();
        renderProducts();
        renderTasks();
    } else {
        errorMsg.classList.remove('hidden');
    }
}

// Logout
function logout() {
    document.getElementById('loginScreen').style.display = 'block';
    document.getElementById('appScreen').style.display = 'none';
    document.getElementById('username').value = '';
    document.getElementById('password').value = '';
}

// Cambiar de pestaña
function switchTab(tabName) {
    document.querySelectorAll('.tab').forEach(tab => tab.classList.remove('active'));
    document.querySelectorAll('.section').forEach(section => section.classList.remove('active'));
    
    event.target.classList.add('active');
    document.getElementById(tabName).classList.add('active');
}

// Renderizar orden de turnos
function renderTurnOrder() {
    const container = document.getElementById('turnOrder');
    container.innerHTML = '';

    personas.forEach((persona, index) => {
        const isCurrent = index === state.currentTurn;
        const card = document.createElement('div');
        card.className = `person-card ${isCurrent ? 'current' : ''}`;
        card.innerHTML = `
            <div class="name">${persona}</div>
            <div class="badge">${isCurrent ? 'LE TOCA AHORA' : `Posición ${index + 1}`}</div>
        `;
        container.appendChild(card);
    });
}

// Siguiente turno
function nextTurn() {
    state.currentTurn = (state.currentTurn + 1) % personas.length;
    saveState();
    renderTurnOrder();
}

// Renderizar productos
function renderProducts() {
    const container = document.getElementById('productList');
    container.innerHTML = '';

    state.products.forEach((product, index) => {
        const productItem = document.createElement('div');
        productItem.className = 'task-item';
        productItem.style.background = product.needed ? '#fff3cd' : '#f8f9fa';
        productItem.innerHTML = `
            <div class="task-info">
                <div class="task-name">${product.name}</div>
                <div class="task-assigned">${product.needed ? '⚠️ Necesario comprar' : '✅ Disponible'}</div>
            </div>
            <input type="checkbox" ${product.needed ? 'checked' : ''} onchange="toggleProduct(${index})">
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

// Renderizar tareas
function renderTasks() {
    const container = document.getElementById('taskList');
    container.innerHTML = '';

    if (state.tasks.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: #999; padding: 40px;">No hay tareas aún. ¡Añade la primera!</p>';
        return;
    }

    state.tasks.forEach((task, index) => {
        const taskItem = document.createElement('div');
        taskItem.className = 'task-item';
        taskItem.innerHTML = `
            <div class="task-info">
                <div class="task-name">${task.name}</div>
                <div class="task-assigned">Asignado a: ${task.assignedTo}</div>
            </div>
            <input type="checkbox" ${task.completed ? 'checked' : ''} onchange="toggleTask(${index})">
        `;
        container.appendChild(taskItem);
    });
}

// Añadir tarea
function addTask() {
    const name = document.getElementById('taskName').value;
    const assignedTo = document.getElementById('taskAssign').value;

    if (!name.trim()) {
        alert('Por favor, ingresa un nombre para la tarea');
        return;
    }

    state.tasks.push({
        name: name,
        assignedTo: assignedTo,
        completed: false
    });

    document.getElementById('taskName').value = '';
    saveState();
    renderTasks();
}

// Marcar/desmarcar tarea
function toggleTask(index) {
    state.tasks[index].completed = !state.tasks[index].completed;
    saveState();
    renderTasks();
}

// Inicializar
loadState();
