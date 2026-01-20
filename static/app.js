const chatEl = document.getElementById("chat");
const msgEl = document.getElementById("msg");
const sendBtn = document.getElementById("send");
const statusEl = document.getElementById("status");

const playBtn = document.getElementById("play");
const stopBtn = document.getElementById("stop");

let huVoice = null;
let lastAssistantText = "";

function setStatus(text) {
  statusEl.textContent = text || "";
}

function addBubble(role, text) {
  const div = document.createElement("div");
  div.className = `bubble ${role}`;
  div.textContent = text;
  chatEl.appendChild(div);
  chatEl.scrollTop = chatEl.scrollHeight;
}

function pickHungarianVoice() {
  if (!("speechSynthesis" in window)) return null;
  const voices = window.speechSynthesis.getVoices() || [];
  return voices.find(v => (v.lang || "").toLowerCase().startsWith("hu")) || null;
}

function stopSpeaking() {
  if (!("speechSynthesis" in window)) return;
  try { window.speechSynthesis.cancel(); } catch (_) {}
}

function speakHungarian(text) {
  if (!("speechSynthesis" in window)) {
    addBubble("assistant", "A böngésződ nem támogatja a beszédszintézist (speechSynthesis).");
    return;
  }
  if (!text) return;

  stopSpeaking();

  const u = new SpeechSynthesisUtterance(text);
  u.lang = "hu-HU";
  if (huVoice) u.voice = huVoice;

  u.rate = 1.0;
  u.pitch = 1.0;
  u.volume = 1.0;

  playBtn.disabled = true;
  stopBtn.disabled = false;

  u.onend = () => {
    playBtn.disabled = !lastAssistantText;
    stopBtn.disabled = true;
  };
  u.onerror = () => {
    playBtn.disabled = !lastAssistantText;
    stopBtn.disabled = true;
  };

  window.speechSynthesis.speak(u);
}

function initVoices() {
  huVoice = pickHungarianVoice();
}

initVoices();
if ("speechSynthesis" in window) {
  window.speechSynthesis.onvoiceschanged = () => initVoices();
}

// Gombok alapállapot
playBtn.disabled = true;
stopBtn.disabled = true;

playBtn.addEventListener("click", () => {
  if (!lastAssistantText) return;
  setStatus("Felolvasás...");
  speakHungarian(lastAssistantText);
  setStatus("");
});

stopBtn.addEventListener("click", () => {
  stopSpeaking();
  playBtn.disabled = !lastAssistantText;
  stopBtn.disabled = true;
  setStatus("");
});

async function sendMessage() {
  const text = msgEl.value.trim();
  if (!text) return;

  msgEl.value = "";
  addBubble("user", text);
  setStatus("Gondolkodom...");

  sendBtn.disabled = true;

  try {
    const r = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: text })
    });

    const data = await r.json();
    if (!r.ok) throw new Error(data.error || "Hiba a /api/chat hívásnál");

    const answer = data.answer || "(nincs válasz)";
    addBubble("assistant", answer);
    lastAssistantText = answer;

    playBtn.disabled = false;
    stopBtn.disabled = true;

    setStatus("Felolvasás...");
    speakHungarian(answer);
    setStatus("");

  } catch (e) {
    addBubble("assistant", `Hiba: ${e.message}`);
    setStatus("Hiba történt.");
  } finally {
    sendBtn.disabled = false;
    msgEl.focus();
  }
}

sendBtn.addEventListener("click", sendMessage);
msgEl.addEventListener("keydown", (e) => {
  if (e.key === "Enter") sendMessage();
});

addBubble("assistant", "Szia! Kérdezz bármit Forma–1 témában. 🙂 A válaszokat fel is tudom olvasni.");
msgEl.focus();