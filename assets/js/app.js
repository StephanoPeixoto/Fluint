// FLUINT Mobile Web + Backend
// Frontend completo com integração para IA via backend Node.

// CONFIG DE IA (JÁ APONTANDO PARA O BACKEND LOCAL)
const USE_REMOTE_AI = true;
const REMOTE_AI_URL = "http://localhost:3000/chat";
const REMOTE_AI_API_KEY = ""; // não precisa: o backend cuida da key

const STORAGE_KEY = "fluint_mobile_state_ai_v1";

// ======= ÁUDIO / PRONÚNCIA =======

async function speakText(text, lang = "pt-BR") {
  try {
    const response = await fetch("http://localhost:3000/tts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, lang }),
    });

    if (!response.ok) {
      console.error("Erro ao chamar /tts:", await response.text());
      return;
    }

    const arrayBuffer = await response.arrayBuffer();
    const blob = new Blob([arrayBuffer], { type: "audio/mpeg" });
    const url = URL.createObjectURL(blob);

    const audio = new Audio(url);
    audio.play();
  } catch (err) {
    console.error("Erro ao tocar áudio:", err);
  }
}


const defaultState = {
  userName: "Chefe",
  phone: "",
  age: "",
  targetLanguage: "Inglês",
  goal: "viagem",
  dailyMinutes: 15,
  streakDays: 0,
  lessonsCompleted: 0,
  lastLessonDate: null,
  onboarded: false,
};

let state = loadState();

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...defaultState };
    const parsed = JSON.parse(raw);
    return { ...defaultState, ...parsed };
  } catch (e) {
    console.warn("Erro ao carregar state, usando default", e);
    return { ...defaultState };
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  updateUI();
}

function updateUI() {
  const nameEl = document.getElementById("user-name-display");
  const langEl = document.getElementById("target-language-display");
  const minutesEl = document.getElementById("daily-minutes-display");
  const goalEl = document.getElementById("goal-display");
  const streakEl = document.getElementById("streak-display");

  if (nameEl) nameEl.textContent = state.userName;
  if (langEl) langEl.textContent = state.targetLanguage;
  if (minutesEl) minutesEl.textContent = state.dailyMinutes;
  if (goalEl) goalEl.textContent = state.goal;
  if (streakEl) streakEl.textContent = state.streakDays;

  const nameInput = document.getElementById("user-name-input");
  const phoneInput = document.getElementById("phone-input");
  const ageInput = document.getElementById("age-input");
  const langSelect = document.getElementById("target-language-select");
  const goalSelect = document.getElementById("goal-select");
  const minutesInput = document.getElementById("daily-minutes-input");
  const streakProfile = document.getElementById("profile-streak");
  const lessonsCompleted = document.getElementById("lessons-completed");

  if (nameInput) nameInput.value = state.userName;
  if (phoneInput) phoneInput.value = state.phone;
  if (ageInput) ageInput.value = state.age;
  if (langSelect) langSelect.value = state.targetLanguage;
  if (goalSelect) goalSelect.value = state.goal;
  if (minutesInput) minutesInput.value = state.dailyMinutes;
  if (streakProfile) streakProfile.textContent = state.streakDays;
  if (lessonsCompleted) lessonsCompleted.textContent = state.lessonsCompleted;

  renderStudyContent();

  const bottomNav = document.querySelector(".bottom-nav");
  if (state.onboarded) {
    bottomNav?.classList.remove("hidden");
    const active = document.querySelector(".screen.active");
    if (!active || active.id.startsWith("screen-onboarding")) {
      switchScreen("home");
    }
  } else {
    bottomNav?.classList.add("hidden");
    switchScreen("onboarding-welcome");
  }
}

function switchScreen(id) {
  document.querySelectorAll(".screen").forEach((s) => s.classList.remove("active"));
  const target = document.getElementById(`screen-${id}`);
  if (target) target.classList.add("active");

  document.querySelectorAll(".bottom-nav-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.screen === id);
  });
}

function renderStudyContent() {
  const vocabList = document.getElementById("vocab-list");
  const phraseList = document.getElementById("phrase-list");
  if (!vocabList || !phraseList) return;

  vocabList.innerHTML = "";
  phraseList.innerHTML = "";

  const vocab = [
    { word: "airport", translation: "aeroporto", example: "I am at the airport." },
    { word: "meeting", translation: "reunião", example: "I have a meeting at 3 PM." },
    { word: "hotel", translation: "hotel", example: "The hotel is near the beach." },
    { word: "check-in", translation: "check-in", example: "I would like to check in, please." },
  ];

  const phrases = [
    { phrase: "Where is the nearest hotel?", translation: "Onde fica o hotel mais próximo?" },
    { phrase: "Can you help me with my luggage?", translation: "Você pode me ajudar com minha bagagem?" },
    { phrase: "I would like to book a room.", translation: "Eu gostaria de reservar um quarto." },
    { phrase: "What time is the meeting?", translation: "Que horas é a reunião?" },
  ];

  vocab.forEach((item) => {
    const li = document.createElement("li");
    li.innerHTML = `<strong>${item.word}</strong> · ${item.translation}<br><span class="muted">${item.example}</span>`;
    vocabList.appendChild(li);
  });

  phrases.forEach((p) => {
    const li = document.createElement("li");
    li.innerHTML = `<strong>${p.phrase}</strong><br><span class="muted">${p.translation}</span>`;
    phraseList.appendChild(li);
  });

  const today = new Date().toISOString().slice(0, 10);
  const lessonDoneCheckbox = document.getElementById("lesson-done-checkbox");
  if (lessonDoneCheckbox) {
    lessonDoneCheckbox.checked = state.lastLessonDate === today;
  }
}

function markLessonDone() {
  const today = new Date().toISOString().slice(0, 10);
  if (state.lastLessonDate !== today) {
    state.lastLessonDate = today;
    state.lessonsCompleted += 1;
    state.streakDays += 1;
    saveState();
  }
}

// IA SIMULADA (fallback)

function simulateAIResponse(message) {
  if (!message.trim()) {
    return "Say something in English and I will help you 😊";
  }

  const lower = message.toLowerCase();
  let tips = [];

  if (lower.includes("i ") && !message.includes("I ")) {
    tips.push('Remember: "I" is always capitalized in English.');
  }
  if (!/[.!?]$/.test(message.trim())) {
    tips.push("Try to finish your sentence with a period or question mark.");
  }
  if (lower.includes("because")) {
    tips.push('Nice! Using "because" to explain your reason is great. Try adding more details.');
  }

  let text = `Nice sentence! Let's improve it a little.

🗣 You wrote: "${message}"
✅ Tip: try saying it a bit more clearly and slowly.
`;
  if (tips.length) {
    text += "\n💡 " + tips.join(" ");
  } else {
    text += "\nYou're doing great, keep going! 🚀";
  }
  return text;
}

// Enviar mensagem para IA (remota ou simulada)

async function sendToAI(message, loadingBubble) {
  const container = document.getElementById("chat-container");

  if (USE_REMOTE_AI && REMOTE_AI_URL) {
    try {
      const body = {
        message,
        language: state.targetLanguage,
        goal: state.goal,
        level: "A2",
      };

      const headers = {
        "Content-Type": "application/json",
      };
      if (REMOTE_AI_API_KEY) {
        headers["Authorization"] = "Bearer " + REMOTE_AI_API_KEY;
      }

      const res = await fetch(REMOTE_AI_URL, {
        method: "POST",
        headers,
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        throw new Error("IA backend error " + res.status);
      }

      const data = await res.json();
      const reply = data.reply || "AI reply received but no 'reply' field in response.";
      container.removeChild(loadingBubble);
      appendChatBubble(reply, "ai");
      return;
    } catch (err) {
      console.error("Erro ao chamar IA remota:", err);
      container.removeChild(loadingBubble);
      appendChatBubble("Tive um problema ao falar com o servidor de IA. Vou responder localmente por enquanto. 😊", "ai");
      const simulated = simulateAIResponse(message);
      appendChatBubble(simulated, "ai");
      return;
    }
  }

  container.removeChild(loadingBubble);
  const reply = simulateAIResponse(message);
  appendChatBubble(reply, "ai");
}

// Chat

function appendChatBubble(text, from = "ai") {
  const container = document.getElementById("chat-container");
  if (!container) return;

  const div = document.createElement("div");
  div.classList.add("chat-bubble", from === "user" ? "user" : "ai");

  const author = document.createElement("div");
  author.classList.add("chat-author");
  author.textContent = from === "user" ? "Você" : "FLUINT · IA";

  const msg = document.createElement("div");
  msg.classList.add("chat-text");
  msg.textContent = text;

  div.appendChild(author);
  div.appendChild(msg);

  // se for resposta da IA, adiciona botão de ouvir
  if (from === "ai") {
    const listenBtn = document.createElement("button");
    listenBtn.classList.add("listen-btn");
    listenBtn.type = "button";
    listenBtn.textContent = "🔊 Ouvir pronúncia";
    listenBtn.addEventListener("click", () => {
      speakText(text);
    });
    div.appendChild(listenBtn);
  }

  container.appendChild(div);
  container.scrollTop = container.scrollHeight;
}
function setupChat() {
  const form = document.getElementById("chat-form");
  const input = document.getElementById("chat-input");
  if (!form || !input) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const message = input.value.trim();
    if (!message) return;
    appendChatBubble(message, "user");
    input.value = "";

    appendChatBubble("Typing...", "ai");
    const container = document.getElementById("chat-container");
    const loadingBubble = container.lastChild;

    sendToAI(message, loadingBubble);
  });
}

// Navegação

function setupNavigation() {
  document.querySelectorAll("[data-screen-jump]").forEach((btn) => {
    btn.addEventListener("click", () => {
      switchScreen(btn.dataset.screenJump);
    });
  });

  document.querySelectorAll(".bottom-nav-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const screen = btn.dataset.screen;
      switchScreen(screen);
    });
  });

  const startOnb = document.getElementById("start-onboarding-btn");
  const finishOnb = document.getElementById("finish-onboarding-btn");
  if (startOnb) {
    startOnb.addEventListener("click", () => {
      switchScreen("onboarding-form");
    });
  }
  if (finishOnb) {
    finishOnb.addEventListener("click", handleFinishOnboarding);
  }
}

function handleFinishOnboarding() {
  const name = document.getElementById("onb-name").value.trim();
  const phone = document.getElementById("onb-phone").value.trim();
  const age = document.getElementById("onb-age").value.trim();
  const lang = document.getElementById("onb-language").value;
  const purpose = document.getElementById("onb-purpose").value;
  const minutesRaw = document.getElementById("onb-daily-minutes").value;
  const minutes = parseInt(minutesRaw, 10) || 15;
  const errorEl = document.getElementById("onboarding-error");

  if (!name || !lang || !purpose) {
    errorEl.textContent = "Preencha pelo menos seu nome, língua e finalidade para continuar.";
    return;
  }

  state.userName = name;
  state.phone = phone;
  state.age = age;
  state.targetLanguage = lang;
  state.goal = purpose;
  state.dailyMinutes = Math.max(5, Math.min(minutes, 180));
  state.onboarded = true;

  errorEl.textContent = "";
  saveState();
}

// Perfil

function setupProfile() {
  const saveBtn = document.getElementById("save-profile-btn");
  const resetBtn = document.getElementById("reset-progress-btn");
  const statusEl = document.getElementById("save-profile-status");
  const lessonCheckbox = document.getElementById("lesson-done-checkbox");

  if (saveBtn) {
    saveBtn.addEventListener("click", () => {
      const name = document.getElementById("user-name-input").value.trim() || "Chefe";
      const phone = document.getElementById("phone-input").value.trim();
      const age = document.getElementById("age-input").value.trim();
      const lang = document.getElementById("target-language-select").value;
      const goal = document.getElementById("goal-select").value;
      const minutes = parseInt(document.getElementById("daily-minutes-input").value, 10) || 15;

      state.userName = name;
      state.phone = phone;
      state.age = age;
      state.targetLanguage = lang;
      state.goal = goal;
      state.dailyMinutes = Math.max(5, Math.min(minutes, 180));
      state.onboarded = true;
      saveState();

      if (statusEl) {
        statusEl.textContent = "Configurações salvas ✅";
        setTimeout(() => (statusEl.textContent = ""), 2000);
      }
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      if (!confirm("Tem certeza que deseja zerar seu progresso?")) return;
      state.streakDays = 0;
      state.lessonsCompleted = 0;
      state.lastLessonDate = null;
      saveState();
    });
  }

  if (lessonCheckbox) {
    lessonCheckbox.addEventListener("change", (e) => {
      if (e.target.checked) {
        markLessonDone();
      }
    });
  }
}

// Init

document.addEventListener("DOMContentLoaded", () => {
  setupNavigation();
  setupChat();
  setupProfile();
  updateUI();
    // adiciona botão de ouvir no primeiro balão fixo da IA (se existir)
  const firstAiBubble = document.querySelector("#chat-container .chat-bubble.ai .chat-text");
  if (firstAiBubble) {
    const parent = firstAiBubble.parentElement;
    const listenBtn = document.createElement("button");
    listenBtn.classList.add("listen-btn");
    listenBtn.type = "button";
    listenBtn.textContent = "🔊 Ouvir pronúncia";
    listenBtn.addEventListener("click", () => {
      speakText(firstAiBubble.textContent);
    });
    parent.appendChild(listenBtn);
  }

});
