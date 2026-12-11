
const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => document.querySelectorAll(selector);

// TOAST
function toast(message) {
  const el = $("#toast");
  el.textContent = message;
  el.classList.add("show");
  setTimeout(() => el.classList.remove("show"), 2500);
}

// NAVIGATION
function openPage(page) {
  $$(".page").forEach(el => el.classList.remove("active"));
  $$(".nav").forEach(el => el.classList.remove("active"));

  const target = document.getElementById(page);
  if (target) target.classList.add("active");

  const nav = document.querySelector(`.nav[data-page="${page}"]`);
  if (nav) nav.classList.add("active");

  $("#sidebar").classList.remove("open");
}

$$("[data-page]").forEach(btn => {
  btn.addEventListener("click", () => openPage(btn.dataset.page));
});

// MOBILE MENU
$("#menuBtn").addEventListener("click", () => {
  $("#sidebar").classList.toggle("open");
});

// NEW CHAT
function newChat() {
  $("#messages").innerHTML = "";
  $("#chatInput").value = "";
  openPage("chat");

  addBotMessage(
    "Hey there! 👋 Welcome back to Nova AI. What would you like to create today?"
  );

  toast("New conversation started!");
}

$("#newChat").addEventListener("click", newChat);

// MESSAGE SYSTEM
function addUserMessage(text) {
  const row = document.createElement("div");
  row.className = "message-row user-row";

  const content = document.createElement("div");
  content.className = "message-content";

  const bubble = document.createElement("div");
  bubble.className = "bubble user-bubble";

  const message = document.createElement("span");
  message.textContent = text;

  const time = document.createElement("small");
  time.textContent = new Date().toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit"
  }) + " ✓✓";

  bubble.append(message, time);
  content.appendChild(bubble);

  const avatar = document.createElement("div");
  avatar.className = "user-avatar";
  avatar.textContent = "N";

  row.append(content, avatar);
  $("#messages").appendChild(row);
  scrollChat();
}

function addBotMessage(text) {
  const row = document.createElement("div");
  row.className = "message-row bot-row";

  const avatar = document.createElement("div");
  avatar.className = "message-avatar";
  avatar.textContent = "N";

  const content = document.createElement("div");
  content.className = "message-content";

  const bubble = document.createElement("div");
  bubble.className = "bubble bot-bubble";

  const message = document.createElement("span");
  message.textContent = text;

  const time = document.createElement("small");
  time.textContent = new Date().toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit"
  });

  bubble.append(message, time);
  content.appendChild(bubble);
  row.append(avatar, content);

  $("#messages").appendChild(row);
  scrollChat();
}

function scrollChat() {
  const messages = $("#messages");
  messages.scrollTop = messages.scrollHeight;
}


const API_URL = "https://nova-ai-d0kw.onrender.com";

async function sendMessage() {
  const input = $("#chatInput");
  const text = input.value.trim();

  if (!text) return;

  addUserMessage(text);
  input.value = "";

  const typing = document.createElement("div");
  typing.className = "message-row bot-row";
  typing.id = "typing";

  const avatar = document.createElement("div");
  avatar.className = "message-avatar";
  avatar.textContent = "N";

  const bubble = document.createElement("div");
  bubble.className = "bubble bot-bubble";
  bubble.textContent = "Nova is thinking...";

  typing.append(avatar, bubble);
  $("#messages").appendChild(typing);
  scrollChat();

  $("#sendBtn").disabled = true;

  try {
    const response = await fetch(`${API_URL}/api/chat`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        message: text
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.detail || "AI request failed.");
    }

    if (!data.reply) {
      throw new Error("Empty AI response.");
    }

    typing.remove();
    addBotMessage(data.reply);
    saveHistory(text);

  } catch (error) {
    typing.remove();

    addBotMessage(
      "Sorry! Nova AI couldn't respond. " +
      error.message
    );

    console.error("NOVA AI Error:", error);
  } finally {
    $("#sendBtn").disabled = false;
    input.focus();
  }
}

$("#sendBtn").addEventListener("click", sendMessage);

$("#chatInput").addEventListener("keydown", e => {
  if (e.key === "Enter" && !e.shiftKey) {
    e.preventDefault();
    sendMessage();
  }
});


// QUICK PROMPTS
$$("[data-prompt]").forEach(btn => {
  btn.addEventListener("click", () => {
    $("#chatInput").value = btn.dataset.prompt;
    $("#chatInput").focus();
  });
});

// CHAT HISTORY
function saveHistory(text) {
  let history = JSON.parse(localStorage.getItem("novaHistory") || "[]");

  history.unshift({
    text,
    time: new Date().toISOString()
  });

  history = history.slice(0, 20);
  localStorage.setItem("novaHistory", JSON.stringify(history));
  renderHistory();
}

function renderHistory(filter = "") {
  const history = JSON.parse(localStorage.getItem("novaHistory") || "[]");
  const container = $("#chatHistory");

  container.innerHTML = "";

  history
    .filter(item => item.text.toLowerCase().includes(filter.toLowerCase()))
    .forEach(item => {
      const button = document.createElement("button");
      button.className = "history-item";
      button.textContent = "☏ " + item.text.slice(0, 27);
      button.addEventListener("click", () => {
        openPage("chat");
        $("#chatInput").value = item.text;
        $("#chatInput").focus();
      });
      container.appendChild(button);
    });
}

renderHistory();

$("#historySearch").addEventListener("input", e => {
  renderHistory(e.target.value);
});

$("#clearHistory").addEventListener("click", () => {
  localStorage.removeItem("novaHistory");
  renderHistory();
  toast("Chat history cleared!");
});

// COPY CHAT
$("#copyChat").addEventListener("click", async () => {
  const text = $("#messages").innerText;

  try {
    await navigator.clipboard.writeText(text);
    toast("Chat copied!");
  } catch {
    toast("Clipboard permission unavailable.");
  }
});

// SEARCH CHAT
$("#searchChat").addEventListener("click", () => {
  const query = prompt("Search messages:");
  if (!query) return;

  const found = $("#messages").innerText
    .toLowerCase()
    .includes(query.toLowerCase());

  toast(found ? "Message found!" : "No matching message.");
});

// CHAT OPTIONS
$("#chatOptions").addEventListener("click", () => {
  toast("Nova Chat Options");
});

// THEME
$("#themeBtn").addEventListener("click", () => {
  document.body.classList.toggle("dark-mode");
  toast("Theme changed!");
});

// NOTIFICATION
$("#notificationBtn").addEventListener("click", () => {
  toast("You're all caught up! ✨");
});

// ATTACHMENT
$("#attachBtn").addEventListener("click", () => {
  const fileInput = document.createElement("input");
  fileInput.type = "file";
  fileInput.accept = "image/*,.pdf,.txt";
  fileInput.onchange = () => {
    if (fileInput.files[0]) {
      toast("Selected: " + fileInput.files[0].name);
    }
  };
  fileInput.click();
});

// EMOJI
$("#emojiBtn").addEventListener("click", () => {
  $("#chatInput").value += " 😊";
  $("#chatInput").focus();
});

// MICROPHONE
$("#micBtn").addEventListener("click", () => {
  const SpeechRecognition =
    window.SpeechRecognition || window.webkitSpeechRecognition;

  if (!SpeechRecognition) {
    toast("Voice input is not supported in this browser.");
    return;
  }

  const recognition = new SpeechRecognition();
  recognition.lang = "en-US";

  recognition.onresult = event => {
    $("#chatInput").value += event.results[0][0].transcript;
  };

  recognition.onerror = () => toast("Voice recognition failed.");
  recognition.start();
});


// NOVA AI IMAGE GENERATOR
$("#imageGenerate").addEventListener("click", async () => {
  const prompt = $("#imagePrompt").value.trim();
  const button = $("#imageGenerate");
  const result = $("#imageResult");

  if (!prompt) {
    toast("Please describe your image first.");
    return;
  }

  button.disabled = true;
  button.textContent = "Generating...";
  result.textContent = "✨ NOVA AI is creating your image...";

  try {
    const response = await fetch(`${API_URL}/api/image`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ prompt })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.detail || "Image generation failed");
    }

    if (!data.image) {
      throw new Error("No image received");
    }

    const img = document.createElement("img");
    img.src = data.image;
    img.alt = prompt;
    img.style.maxWidth = "100%";
    img.style.height = "auto";
    img.style.display = "block";
    img.style.borderRadius = "12px";

    result.replaceChildren(img);
    toast("Image generated successfully!");

  } catch (error) {
    result.textContent = "❌ " + error.message;
    toast("Image generation failed.");
  } finally {
    button.disabled = false;
    button.textContent = "Generate Image";
  }
});


// VIDEO TOOL DEMO
$("#videoGenerate").addEventListener("click", () => {
  const prompt = $("#videoPrompt").value.trim();

  if (!prompt) {
    toast("Please describe your video first.");
    return;
  }

  $("#videoResult").textContent =
    "Video generation needs a video AI API connection. Prompt: " + prompt;

  toast("Video prompt prepared!");
});

// WRITING / CODE / MUSIC DEMO
$$("[data-demo]").forEach(btn => {
  btn.addEventListener("click", () => {
    const textarea = btn.parentElement.querySelector("textarea");

    if (!textarea.value.trim()) {
      toast("Please enter your idea first.");
      return;
    }

    toast(btn.dataset.demo + " requires AI API integration.");
  });
});

// UPGRADE
$("#upgradeBtn").addEventListener("click", () => {
  toast("Nova Pro subscription coming soon!");
});

$("#viewAll").addEventListener("click", () => {
  openPage("chat");
  toast("Explore Nova AI Tools!");
});

console.log("Nova AI initialized successfully ✨");
