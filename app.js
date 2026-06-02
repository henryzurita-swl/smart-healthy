// ==========================================
// 1. VARIABLES DE ESTADO GLOBALES
// ==========================================
let currentCalories = 0;
let targetCalories = 2000;

let currentWater = 0.0;
let targetWater = 2.0;

let activeType = ''; 
let clickedButton = null;    
let homeHTML = '';           
let selectedDayPlanner = ''; 
// Variables para el módulo de Perfil de Usuario
let initialWeight = 70; // Peso inicial de referencia para saber cuánto ha bajado/subido
let currentWeight = 68; // Peso actual que se modifica con + y -
let targetWeight = 65;  // Peso meta al que se quiere llegar
// Acumuladores calóricos por día de la agenda semanal
let dayTotals = { martes: 1150, miercoles: 760, jueves: 0, viernes: 0, sabado: 0, domingo: 0, lunes: 0 };

// Elementos de la interfaz de consumo rápidos
const consumeModal = document.getElementById('consume-modal');
const consumeInput = document.getElementById('consume-input');
const modalTitle = document.getElementById('modal-title');
const modalUnit = document.getElementById('modal-unit');

// Elementos de la interfaz de metas
const goalModal = document.getElementById('goal-modal');
const goalInput = document.getElementById('goal-input');
const goalModalTitle = document.getElementById('goal-modal-title');
const goalModalUnit = document.getElementById('goal-modal-unit');

// ==========================================
// 2. CONTROL DE FLUJO (PANTALLAS DE ACCESO)
// ==========================================

function showLoginForm() {
    document.getElementById('welcome-screen').style.display = 'none';
    document.getElementById('login-form-screen').style.display = 'flex';
}

function backToWelcome() {
    document.getElementById('login-form-screen').style.display = 'none';
    document.getElementById('welcome-screen').style.display = 'flex';
}

function handleLogin(event) {
    event.preventDefault(); 
    
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;

    if (email && password) {
        document.getElementById('login-form-screen').style.display = 'none';
        document.getElementById('main-app').style.display = 'block';
        
        homeHTML = document.getElementById('app-content').innerHTML;
        updateUI();
    }
}

// ==========================================
// 3. REGISTRO DE CONSUMO DIARIO (HOME)
// ==========================================

function openModal(type) {
    activeType = type;
    const e = window.event || arguments.callee.caller.arguments[0];
    clickedButton = e.currentTarget; 
    
    consumeInput.value = '';
    if (type === 'water') {
        modalTitle.innerText = 'Registrar consumo de Agua';
        modalUnit.innerText = 'Litros (L)';
        consumeInput.placeholder = 'Ej. 0.25';
    } else {
        modalTitle.innerText = 'Registrar Calorías';
        modalUnit.innerText = 'kcal';
        consumeInput.placeholder = 'Ej. 350';
    }
    consumeModal.classList.add('active');
}

function closeModal() {
    consumeModal.classList.remove('active');
    clickedButton = null;
}

function saveConsume() {
    const value = parseFloat(consumeInput.value);
    if (!isNaN(value) && value > 0) {
        if (activeType === 'water') {
            currentWater += value;
        } else {
            currentCalories += value;
        }
        
        if (clickedButton && !clickedButton.classList.contains('add-btn')) {
            clickedButton.classList.add('active');
        }
        
        updateUI();
    }
    closeModal();
}

// ==========================================
// 4. CONFIGURACIÓN DE METAS DIARIAS
// ==========================================

function openGoalModal(type) {
    activeType = type;
    goalInput.value = '';
    if (type === 'water') {
        goalModalTitle.innerText = 'Definir Meta de Agua';
        goalModalUnit.innerText = 'L';
        goalInput.placeholder = targetWater;
    } else {
        goalModalTitle.innerText = 'Definir Meta de Calorías';
        goalModalUnit.innerText = 'kcal';
        goalInput.placeholder = targetCalories;
    }
    goalModal.classList.add('active');
}

function closeGoalModal() {
    goalModal.classList.remove('active');
}

function saveGoal() {
    const value = parseFloat(goalInput.value);
    if (!isNaN(value) && value > 0) {
        if (activeType === 'water') {
            targetWater = value;
        } else {
            targetCalories = value;
        }
        updateUI();
    }
    closeGoalModal();
}

// ==========================================
// 5. RENDERIZADO VISUAL EN TIEMPO REAL
// ==========================================
function updateUI() {
    const calTextEl = document.getElementById('cal-text');
    const calBarEl = document.getElementById('cal-bar');
    const waterTextEl = document.getElementById('water-text');
    const waterBarEl = document.getElementById('water-bar');

    if (calTextEl && calBarEl) {
        calTextEl.innerText = `${Math.round(currentCalories)} / ${Math.round(targetCalories)} kcal`;
        let calPercent = (currentCalories / targetCalories) * 100;
        calBarEl.style.width = `${Math.min(calPercent, 100)}%`;
    }

    if (waterTextEl && waterBarEl) {
        waterTextEl.innerText = `${currentWater.toFixed(1)}L / ${targetWater.toFixed(1)}L`;
        let waterPercent = (currentWater / targetWater) * 100;
        waterBarEl.style.width = `${Math.min(waterPercent, 100)}%`;
    }
}

// ==========================================
// 6. CONTROLADOR DE LA BARRA DE NAVEGACIÓN INFERIOR
// ==========================================

function navigateTo(targetSection, element) {
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => item.classList.remove('active'));

    element.classList.add('active');
    const appContent = document.getElementById('app-content');

    switch (targetSection) {
        case 'home':
            appContent.innerHTML = homeHTML;
            updateUI();
            break;
            
        case 'chat':
            appContent.innerHTML = `
                <div class="chat-container">
                    <div class="chat-header">
                        <div class="bot-avatar"><i class="fas fa-leaf"></i></div>
                        <div class="chat-header-info">
                            <h4>Asistente Nutricional</h4>
                            <span>Siempre disponible para ayudarte</span>
                        </div>
                    </div>
                    <div class="chat-messages" id="chat-history">
                        <div class="message bot-message">
                            ¡Hola! Soy tu asistente nutricional inteligente de Smart Healthy. ¿Qué ingredientes tienes en casa hoy o qué plan te gustaría consultar?
                        </div>
                    </div>
                    <form class="chat-input-area" onsubmit="sendMessage(event)">
                        <input type="text" id="user-msg-input" placeholder="Ej: Tengo pollo y arroz / Plan estudiante..." required>
                        <button type="submit" class="btn-send-msg"><i class="fas fa-paper-plane"></i></button>
                    </form>
                </div>`;
            
            setTimeout(() => {
                const history = document.getElementById('chat-history');
                if(history) history.scrollTop = history.scrollHeight;
            }, 50);
            break;

        case 'planificador':
            appContent.innerHTML = `
                <div class="planner-container" style="display: flex; flex-direction: column; gap: 16px; height: 460px; overflow-y: auto; padding-right: 4px;">
                    
                    <div class="day-box">
                        <div class="day-header">
                            <div><h4>Martes</h4><span>10 Mar</span></div>
                            <span class="day-total" id="total-martes">${dayTotals.martes} kcal</span>
                        </div>
                        <div class="day-meals" id="meals-martes">
                            <div class="meal-item">
                                <span class="meal-badge desayuno">Proteína</span>
                                <div class="meal-info"><h5>Bowl de Avena con Frutas</h5><span>320 kcal</span></div>
                                <button class="btn-delete-meal" onclick="deleteMeal(this, 'martes', 320)"><i class="fas fa-trash-alt"></i></button>
                            </div>
                            <div class="meal-item">
                                <span class="meal-badge almuerzo">Carbohidrato</span>
                                <div class="meal-info"><h5>Ensalada César con Pollo</h5><span>450 kcal</span></div>
                                <button class="btn-delete-meal" onclick="deleteMeal(this, 'martes', 450)"><i class="fas fa-trash-alt"></i></button>
                            </div>
                            <div class="meal-item">
                                <span class="meal-badge cena">Vegetal</span>
                                <div class="meal-info"><h5>Salmón con Verduras</h5><span>380 kcal</span></div>
                                <button class="btn-delete-meal" onclick="deleteMeal(this, 'martes', 380)"><i class="fas fa-trash-alt"></i></button>
                            </div>
                        </div>
                        <button class="btn-add-meal-trigger" onclick="openAddMealModal('martes')"><i class="fas fa-plus"></i> Agregar Comida</button>
                    </div>

                    <div class="day-box">
                        <div class="day-header">
                            <div><h4>Miércoles</h4><span>11 Mar</span></div>
                            <span class="day-total" id="total-miercoles">${dayTotals.miercoles} kcal</span>
                        </div>
                        <div class="day-meals" id="meals-miercoles">
                            <div class="meal-item">
                                <span class="meal-badge desayuno">Proteína</span>
                                <div class="meal-info"><h5>Tostadas con Aguacate</h5><span>280 kcal</span></div>
                                <button class="btn-delete-meal" onclick="deleteMeal(this, 'miercoles', 280)"><i class="fas fa-trash-alt"></i></button>
                            </div>
                            <div class="meal-item">
                                <span class="meal-badge almuerzo">Carbohidrato</span>
                                <div class="meal-info"><h5>Arroz con Pollo</h5><span>480 kcal</span></div>
                                <button class="btn-delete-meal" onclick="deleteMeal(this, 'miercoles', 480)"><i class="fas fa-trash-alt"></i></button>
                            </div>
                        </div>
                        <button class="btn-add-meal-trigger" onclick="openAddMealModal('miercoles')"><i class="fas fa-plus"></i> Agregar Comida</button>
                    </div>

                    <div class="day-box">
                        <div class="day-header">
                            <div><h4>Jueves</h4><span>12 Mar</span></div>
                            <span class="day-total" id="total-jueves">${dayTotals.jueves} kcal</span>
                        </div>
                        <div class="day-meals" id="meals-jueves"></div>
                        <button class="btn-add-meal-trigger" onclick="openAddMealModal('jueves')"><i class="fas fa-plus"></i> Agregar Comida</button>
                    </div>

                    <div class="day-box">
                        <div class="day-header">
                            <div><h4>Viernes</h4><span>13 Mar</span></div>
                            <span class="day-total" id="total-viernes">${dayTotals.viernes} kcal</span>
                        </div>
                        <div class="day-meals" id="meals-viernes"></div>
                        <button class="btn-add-meal-trigger" onclick="openAddMealModal('viernes')"><i class="fas fa-plus"></i> Agregar Comida</button>
                    </div>

                    <div class="day-box">
                        <div class="day-header">
                            <div><h4>Sábado</h4><span>14 Mar</span></div>
                            <span class="day-total" id="total-sabado">${dayTotals.sabado} kcal</span>
                        </div>
                        <div class="day-meals" id="meals-sabado"></div>
                        <button class="btn-add-meal-trigger" onclick="openAddMealModal('sabado')"><i class="fas fa-plus"></i> Agregar Comida</button>
                    </div>

                    <div class="day-box">
                        <div class="day-header">
                            <div><h4>Domingo</h4><span>15 Mar</span></div>
                            <span class="day-total" id="total-domingo">${dayTotals.domingo} kcal</span>
                        </div>
                        <div class="day-meals" id="meals-domingo"></div>
                        <button class="btn-add-meal-trigger" onclick="openAddMealModal('domingo')"><i class="fas fa-plus"></i> Agregar Comida</button>
                    </div>

                    <div class="day-box">
                        <div class="day-header">
                            <div><h4>Lunes</h4><span>16 Mar</span></div>
                            <span class="day-total" id="total-lunes">${dayTotals.lunes} kcal</span>
                        </div>
                        <div class="day-meals" id="meals-lunes"></div>
                        <button class="btn-add-meal-trigger" onclick="openAddMealModal('lunes')"><i class="fas fa-plus"></i> Agregar Comida</button>
                    </div>

                </div>`;
            break;

        case 'recetas':
            showRecipeCategories();
            break;

        case 'perfil':
            // Renderizamos la estructura base inspirada en tu mockup image_c775df.png
            appContent.innerHTML = `
                <!-- Contenedor del Perfil con Scroll Interno -->
                <div class="profile-scroll-container" style="display: flex; flex-direction: column; gap: 16px; height: 460px; overflow-y: auto; padding-right: 4px; margin-top: -10px;">
                    
                    <!-- Bloque Superior Verde: Avatar e Info Básica -->
                    <div style="background-color: #00aa44; border-radius: 24px; padding: 24px 16px; text-align: center; color: #ffffff; margin-bottom: 4px;">
                        <div style="width: 70px; height: 70px; background-color: #ffffff; border-radius: 50%; display: flex; justify-content: center; align-items: center; margin: 0 auto 12px auto; box-shadow: 0 4px 10px rgba(0,0,0,0.05);">
                            <i class="fas fa-user" style="color: #00aa44; font-size: 32px;"></i>
                        </div>
                        <h3 style="font-size: 20px; font-weight: 700; margin-bottom: 4px; color: #ffffff;">Henry</h3>
                        <span style="font-size: 13px; opacity: 0.9;">henry@email.com</span>
                    </div>

                    <!-- Fila de Bloques Interactivos (Peso Actual y Objetivo Meta) -->
                    <div style="display: flex; gap: 12px; width: 100%;">
                        
                        <!-- TARJETA 1: PESO ACTUAL CON CONTROLES +/- -->
                        <div style="background-color: #ffffff; border-radius: 20px; padding: 16px 12px; flex: 1; text-align: center; box-shadow: 0 4px 12px rgba(0,0,0,0.02); border: 1px solid #f1f5f9; display: flex; flex-direction: column; justify-content: space-between; min-height: 135px;">
                            <span style="font-size: 13px; color: #64748b; font-weight: 600; display: block; margin-bottom: 4px;">Peso Actual</span>
                            
                            <!-- Controles Interactivos -->
                            <div style="display: flex; align-items: center; justify-content: center; gap: 10px; margin: 6px 0;">
                                <button onclick="modifyWeight(-0.5)" style="width: 28px; height: 28px; background-color: #f1f5f9; border: none; border-radius: 50%; color: #334155; font-weight: 700; cursor: pointer; display: flex; justify-content: center; align-items: center; font-size: 14px;">-</button>
                                <h4 id="profile-current-weight" style="font-size: 20px; color: #1e293b; font-weight: 700; margin: 0;">${currentWeight} kg</h4>
                                <button onclick="modifyWeight(0.5)" style="width: 28px; height: 28px; background-color: #f1f5f9; border: none; border-radius: 50%; color: #334155; font-weight: 700; cursor: pointer; display: flex; justify-content: center; align-items: center; font-size: 14px;">+</button>
                            </div>

                            <span id="profile-weight-diff" style="font-size: 12px; font-weight: 700; display: block;"></span>
                        </div>

                        <!-- TARJETA 2: OBJETIVO META -->
                        <div onclick="changeTargetWeightModal()" style="background-color: #ffffff; border-radius: 20px; padding: 16px 12px; flex: 1; text-align: center; box-shadow: 0 4px 12px rgba(0,0,0,0.02); border: 1px solid #f1f5f9; cursor: pointer; display: flex; flex-direction: column; justify-content: space-between; min-height: 135px;">
                            <span style="font-size: 13px; color: #64748b; font-weight: 600; display: block; margin-bottom: 4px;">Objetivo</span>
                            <h4 id="profile-target-weight" style="font-size: 20px; color: #1e293b; font-weight: 700; margin: 6px 0;">${targetWeight} kg</h4>
                            <span id="profile-weight-remaining" style="font-size: 12px; color: #64748b; font-weight: 500; display: block;"></span>
                        </div>

                    </div>

                    <!-- BARRA DE OBJETIVO ACTUAL RELACIONADA (Estilo image_c775df.png) -->
                    <div style="background-color: #00aa44; border-radius: 22px; padding: 18px; color: #ffffff; text-align: left; box-shadow: 0 4px 15px rgba(0, 170, 68, 0.15);">
                        <div style="display: flex; align-items: center; gap: 14px; margin-bottom: 12px;">
                            <div style="width: 36px; height: 36px; background-color: rgba(255,255,255,0.2); border-radius: 50%; display: flex; justify-content: center; align-items: center; font-size: 16px;">
                                <i class="fas fa-bullseye"></i>
                            </div>
                            <div>
                                <h4 style="font-size: 15px; font-weight: 700; margin: 0; color: #ffffff;">Objetivo Actual</h4>
                                <span id="profile-goal-direction" style="font-size: 12px; opacity: 0.9; display: block; margin-top: 2px;"></span>
                            </div>
                        </div>
                        
                        <!-- Riel e Indicador de la barra -->
                        <div style="width: 100%; height: 8px; background-color: rgba(255,255,255,0.3); border-radius: 10px; overflow: hidden; margin-bottom: 10px;">
                            <div id="profile-progress-bar" style="height: 100%; background-color: #ffffff; border-radius: 10px; width: 0%; transition: width 0.3s ease;"></div>
                        </div>
                        <span id="profile-progress-percentage" style="font-size: 12px; font-weight: 600; display: block;"></span>
                    </div>

                </div>`;
            
            // Renderizar los cálculos automáticos de textos y barras de inmediato
            updateProfileUI();
            break;
    }
}

// ==========================================
// 7. SIMULACIÓN INTELIGENTE CONVERSACIONAL
// ==========================================
function sendMessage(event) {
    event.preventDefault();

    const inputElement = document.getElementById('user-msg-input');
    const chatHistory = document.getElementById('chat-history');
    const messageText = inputElement.value.trim();

    if (messageText === '') return;

    chatHistory.innerHTML += `<div class="message user-message">${messageText}</div>`;
    inputElement.value = '';
    chatHistory.scrollTop = chatHistory.scrollHeight;

    const tempId = "bot-loading-" + Date.now();
    chatHistory.innerHTML += `
        <div class="message bot-message" id="${tempId}">
            <i class="fas fa-spinner fa-spin"></i> Smart Healthy está analizando tu consulta...
        </div>`;
    chatHistory.scrollTop = chatHistory.scrollHeight;

    setTimeout(() => {
        const loadingBubble = document.getElementById(tempId);
        if (!loadingBubble) return;

        const textoMinusc = messageText.toLowerCase();
        let respuestaBot = "";

        if (textoMinusc.includes("pollo") || textoMinusc.includes("arroz") || textoMinusc.includes("espinaca")) {
            respuestaBot = "<b>¡Excelente combinación! 🥗</b><br><br>Con lo que tienes en casa te sugiero preparar un <b>Bowl de Pollo a la Plancha con Arroz Integral y Espinacas</b>.<br><br><b>💡 Educación Nutricional:</b> El pollo te aporta proteínas magras, el arroz carbohidratos de absorción lenta y la espinaca hierro.";
        } 
        else if (textoMinusc.includes("quinoa") || textoMinusc.includes("arroz o quinoa")) {
            respuestaBot = "<b>¡Gran pregunta educativa! 🌾</b><br><br>Si tu objetivo es ganar masa muscular, la <b>quinoa</b> es ligeramente superior porque es una proteína completa. El arroz es una excelente fuente de energía económica.";
        }
        else if (textoMinusc.includes("estudiante") || textoMinusc.includes("presupuesto") || textoMinusc.includes("barato") || textoMinusc.includes("economico")) {
            respuestaBot = "<b>📋 Plan para Estudiantes Activado:</b><br><br>Comer sano no es caro. Te recomiendo basar tu semana en proteínas accesibles como huevo, atún en agua y legumbres (lentejas).";
        }
        else if (textoMinusc.includes("gym") || textoMinusc.includes("deporte") || textoMinusc.includes("musculo") || textoMinusc.includes("entrenar")) {
            respuestaBot = "<b>💪 Plan para Deportistas de Alto Rendimiento:</b><br><br>Para optimizar tu recuperación muscular, consume porciones estables de proteínas (pescado, pollo) y carbohidratos complejos antes y después de entrenar.";
        }
        else if (textoMinusc.includes("hola") || textoMinusc.includes("buenos dias") || textoMinusc.includes("buenas tardes")) {
            respuestaBot = "¡Hola! Qué gusto saludarte. Soy el asistente de Smart Healthy. Cuéntame, ¿qué ingredientes tienes disponibles hoy o qué duda nutricional tienes?";
        }
        else {
            respuestaBot = "<b>¡Entendido! 🍏</b><br><br>He registrado tu consulta. Recuerda que mi enfoque principal en Smart Healthy es enseñarte a seleccionar mejores hábitos según tu presupuesto diario.";
        }

        loadingBubble.innerHTML = respuestaBot;
        loadingBubble.removeAttribute('id');
        chatHistory.scrollTop = chatHistory.scrollHeight;
    }, 1200);
}

// ==========================================
// 8. LÓGICA DEL PLANIFICADOR SEMANAL (CÁLCULO SECO)
// ==========================================

function openAddMealModal(day) {
    selectedDayPlanner = day;
    const modalEl = document.getElementById('add-meal-modal');
    if (modalEl) modalEl.classList.add('active');
}

function closeAddMealModal() {
    const modalEl = document.getElementById('add-meal-modal');
    if (modalEl) modalEl.classList.remove('active');
    selectedDayPlanner = '';
}

function saveNewMeal() {
    const type = document.getElementById('planner-meal-type').value;
    const name = document.getElementById('planner-meal-name').value.trim();
    const weightGramos = parseFloat(document.getElementById('planner-meal-weight').value);

    if (name === '' || isNaN(weightGramos) || weightGramos <= 0) {
        alert("Por favor ingresa un nombre y un peso válido en gramos.");
        return;
    }

    let multiplicador = 1.3; 
    let badgeClass = "almuerzo"; 

    if (type === "Proteína") {
        multiplicador = 1.6; 
        badgeClass = "desayuno"; 
    } else if (type === "Vegetal") {
        multiplicador = 0.4; 
        badgeClass = "cena"; 
    }

    const calculatedCalories = Math.round(weightGramos * multiplicador);
    const mealsContainer = document.getElementById(`meals-${selectedDayPlanner}`);
    
    if (mealsContainer) {
        mealsContainer.innerHTML += `
            <div class="meal-item">
                <span class="meal-badge ${badgeClass}">${type}</span>
                <div class="meal-info">
                    <h5>${name} (${weightGramos}g)</h5>
                    <span>${calculatedCalories} kcal</span>
                </div>
                <button class="btn-delete-meal" onclick="deleteMeal(this, '${selectedDayPlanner}', ${calculatedCalories})"><i class="fas fa-trash-alt"></i></button>
            </div>`;
    }

    dayTotals[selectedDayPlanner] += calculatedCalories;
    const totalEl = document.getElementById(`total-${selectedDayPlanner}`);
    if (totalEl) totalEl.innerText = `${dayTotals[selectedDayPlanner]} kcal`;

    currentCalories += calculatedCalories;
    updateUI();
    closeAddMealModal();
}

function deleteMeal(buttonElement, day, calories) {
    buttonElement.parentElement.remove();
    dayTotals[day] = Math.max(0, dayTotals[day] - calories);
    const totalEl = document.getElementById(`total-${day}`);
    if (totalEl) totalEl.innerText = `${dayTotals[day]} kcal`;
    
    currentCalories = Math.max(0, currentCalories - calories);
    updateUI();
}

// ==========================================
// 9. LÓGICA DE RECETAS POR OBJETIVO
// ==========================================

function showRecipeCategories() {
    const appContent = document.getElementById('app-content');
    appContent.innerHTML = `
        <div class="recipes-scroll-container" style="display: flex; flex-direction: column; gap: 16px; height: 460px; overflow-y: auto; padding-right: 4px;">
            <h3 style="color: #ffffff; font-size: 16px; font-weight: 700; text-align: left; margin-bottom: 4px;">Selecciona tu objetivo:</h3>
            
            <div class="recipe-goal-card" onclick="viewDetailedRecipes('Deportistas', 'bg-gradient-gym')">
                <div class="recipe-card-header bg-gradient-gym" style="border-radius: 24px; cursor: pointer;">
                    <div class="recipe-icon-circle"><i class="fas fa-trophy"></i></div>
                    <div class="recipe-header-text">
                        <h4>Deportistas de Alto Rendimiento</h4>
                        <span>Nutrición optimizada para máximo rendimiento</span>
                    </div>
                </div>
            </div>

            <div class="recipe-goal-card" onclick="viewDetailedRecipes('Vegano', 'bg-gradient-vegan')">
                <div class="recipe-card-header bg-gradient-vegan" style="border-radius: 24px; cursor: pointer;">
                    <div class="recipe-icon-circle"><i class="fas fa-leaf"></i></div>
                    <div class="recipe-header-text">
                        <h4>Vegano</h4>
                        <span>100% recetas basadas en plantas</span>
                    </div>
                </div>
            </div>

            <div class="recipe-goal-card" onclick="viewDetailedRecipes('Estudiantes', 'bg-gradient-students')">
                <div class="recipe-card-header bg-gradient-students" style="border-radius: 24px; cursor: pointer;">
                    <div class="recipe-icon-circle"><i class="fas fa-graduation-cap"></i></div>
                    <div class="recipe-header-text">
                        <h4>Para Estudiantes</h4>
                        <span>Planes accesibles, rápidos y nutritivos</span>
                    </div>
                </div>
            </div>
        </div>`;
}

function viewDetailedRecipes(categoryName, headerClass) {
    const appContent = document.getElementById('app-content');
    
    const recipeDatabase = {
        "Deportistas": [
            {
                name: "Salmón con Arroz Integral",
                desc: "Filete de salmón rico en omega-3 acompañado de arroz complejo.",
                img: "https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=500&auto=format&fit=crop&q=60",
                time: "25 min", cal: "520 kcal", port: "1 porción", nivel: "Medio"
            },
            {
                name: "Bowl de Acai Proteico",
                desc: "Base de acai puro con topping de plátano, granola y proteína en polvo.",
                img: "https://images.unsplash.com/photo-1590301157890-4810ed352733?w=500&auto=format&fit=crop&q=60",
                time: "10 min", cal: "410 kcal", port: "1 porción", nivel: "Fácil"
            }
        ],
        "Vegano": [
            {
                name: "Tofu Salteado con Brócoli",
                desc: "Cubos de tofu crujientes marinados en soya con vegetales al wok.",
                img: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&auto=format&fit=crop&q=60",
                time: "15 min", cal: "310 kcal", port: "2 porciones", nivel: "Fácil"
            },
            {
                name: "Buddha Bowl de Quinoa",
                desc: "Quinoa orgánica, garbanzos rostizados, aguacate y aderezo de tahini.",
                img: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=500&auto=format&fit=crop&q=60",
                time: "20 min", cal: "450 kcal", port: "1 porción", nivel: "Fácil"
            }
        ],
        "Estudiantes": [
            {
                name: "Pasta Integral con Verduras",
                desc: "Pasta integral con vegetales frescos y aceite de oliva.",
                img: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=500&auto=format&fit=crop&q=60",
                time: "20 min", cal: "380 kcal", port: "2 porciones", nivel: "Fácil"
            },
            {
                name: "Tortilla de Huevos y Atún",
                desc: "Preparación ultra rápida y económica con alto valor de proteína magra.",
                img: "https://images.unsplash.com/photo-1525351484163-7529414344d8?w=500&auto=format&fit=crop&q=60",
                time: "8 min", cal: "290 kcal", port: "1 porción", nivel: "Fácil"
            }
        ]
    };

    const recipes = recipeDatabase[categoryName];

    appContent.innerHTML = `
        <div class="detailed-recipe-header">
            <div style="display: flex; align-items: center; gap: 12px;">
                <button onclick="showRecipeCategories()" style="background: none; border: none; color: white; font-size: 18px; cursor: pointer;"><i class="fas fa-arrow-left"></i></button>
                <h2 style="font-size: 22px; color: white; font-weight: 700; margin: 0;">Para ${categoryName}</h2>
            </div>
            <span style="font-size: 13px; color: #e8f5e9; display: block; margin-top: 4px; padding-left: 30px;">2 recetas disponibles</span>
        </div>

        <div class="detailed-recipes-scroll" style="display: flex; flex-direction: column; gap: 20px; height: 370px; overflow-y: auto; padding: 16px 4px 4px 4px; margin-top: -10px;">
            <div class="recipe-detail-card">
                <div class="recipe-img-box">
                    <img src="${recipes[0].img}" alt="${recipes[0].name}">
                    <span class="recipe-difficulty-badge">${recipes[0].nivel}</span>
                </div>
                <div class="recipe-detail-body">
                    <h4>${recipes[0].name}</h4>
                    <p>${recipes[0].desc}</p>
                    <div class="recipe-meta-row">
                        <span><i class="far fa-clock"></i> ${recipes[0].time}</span>
                        <span><i class="fas fa-fire"></i> ${recipes[0].cal}</span>
                        <span><i class="fas fa-users"></i> ${recipes[0].port}</span>
                    </div>
                    <button class="btn-view-full-recipe">Ver Receta Completa</button>
                </div>
            </div>

            <div class="recipe-detail-card">
                <div class="recipe-img-box">
                    <img src="${recipes[1].img}" alt="${recipes[1].name}">
                    <span class="recipe-difficulty-badge">${recipes[1].nivel}</span>
                </div>
                <div class="recipe-detail-body">
                    <h4>${recipes[1].name}</h4>
                    <p>${recipes[1].desc}</p>
                    <div class="recipe-meta-row">
                        <span><i class="far fa-clock"></i> ${recipes[1].time}</span>
                        <span><i class="fas fa-fire"></i> ${recipes[1].cal}</span>
                        <span><i class="fas fa-users"></i> ${recipes[1].port}</span>
                    </div>
                    <button class="btn-view-full-recipe">Ver Receta Completa</button>
                </div>
            </div>
        </div>`;
}

// Inicialización única por defecto al cargar
updateUI();
// ==========================================
// 10. LÓGICA DE PROGRESO DE PESO INTERACTIVO
// ==========================================

// Suma o resta peso actual con los botones +/-
function modifyWeight(amount) {
    currentWeight = Math.max(30, parseFloat((currentWeight + amount).toFixed(1)));
    
    const weightText = document.getElementById('profile-current-weight');
    if (weightText) weightText.innerText = `${currentWeight} kg`;
    
    updateProfileUI();
}

// Ventana emergente rápida para cambiar el peso meta (Objetivo)
function changeTargetWeightModal() {
    const newTarget = prompt("Ingresa tu peso objetivo (en kg):", targetWeight);
    const parsed = parseFloat(newTarget);
    if (!isNaN(parsed) && parsed > 30) {
        targetWeight = parsed;
        const targetText = document.getElementById('profile-target-weight');
        if (targetText) targetText.innerText = `${targetWeight} kg`;
        updateProfileUI();
    }
}

// Realiza todos los cálculos matemáticos para sincronizar textos y barra de progreso
function updateProfileUI() {
    const diffText = document.getElementById('profile-weight-diff');
    const remainingText = document.getElementById('profile-weight-remaining');
    const goalDirectionText = document.getElementById('profile-goal-direction');
    const progressBar = document.getElementById('profile-progress-bar');
    const progressPercentage = document.getElementById('profile-progress-percentage');

    // 1. Cálculo de cuántos kilos bajó o subió respecto al peso inicial
    const diff = currentWeight - initialWeight;
    if (diffText) {
        if (diff < 0) {
            diffText.innerText = `${diff.toFixed(1)} kg`;
            diffText.style.color = "#00aa44"; // Verde si bajó de peso
        } else if (diff > 0) {
            diffText.innerText = `+${diff.toFixed(1)} kg`;
            diffText.style.color = "#ef4444"; // Rojo si subió de peso
        } else {
            diffText.innerText = "Sin cambios";
            diffText.style.color = "#64748b";
        }
    }

    // 2. Determinar si el objetivo es Perder o Ganar peso
    let isLosing = targetWeight < initialWeight;
    if (goalDirectionText) {
        goalDirectionText.innerText = isLosing ? "Perder peso de forma saludable" : "Ganar masa muscular de forma saludable";
    }

    // 3. Kilos restantes y porcentaje de progreso matemático
    let totalJourney = Math.abs(initialWeight - targetWeight);
    let remaining = Math.abs(currentWeight - targetWeight);

    if (remainingText) {
        if (currentWeight === targetWeight) {
            remainingText.innerText = "¡Meta alcanzada!";
            remainingText.style.color = "#00aa44";
        } else {
            remainingText.innerText = `${remaining.toFixed(1)} kg restantes`;
            remainingText.style.color = "#64748b";
        }
    }

    // Calcular el porcentaje invertido o directo según el camino de la meta
    let percentage = 0;
    if (totalJourney > 0) {
        let progressMade = totalJourney - remaining;
        percentage = Math.round((progressMade / totalJourney) * 100);
        percentage = Math.max(0, Math.min(percentage, 100)); // Límite de 0% a 100%
    } else {
        percentage = currentWeight === targetWeight ? 100 : 0;
    }

    // 4. Actualizar Barra Verde e Indicador Inferior
    if (progressBar) progressBar.style.width = `${percentage}%`;
    if (progressPercentage) {
        if (percentage >= 100) {
            progressPercentage.innerText = "100% completado - ¡Felicidades por tu meta!";
        } else {
            progressPercentage.innerText = `${percentage}% completado - ¡Vas muy bien!`;
        }
    }
}