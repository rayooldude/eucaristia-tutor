import { questions } from "./questions.js";

let currentIndex = 0;
let missed = [];

const message = document.getElementById("message");
const questionBox = document.getElementById("questionBox");
const startBtn = document.getElementById("startBtn");
const micBtn = document.getElementById("micBtn");

// Cross-browser SpeechRecognition
const SpeechRecognition =
  window.SpeechRecognition || window.webkitSpeechRecognition;
const recognition = new SpeechRecognition();
recognition.lang = "es-ES";
recognition.interimResults = false;

function speak(text) {
  const msg = new SpeechSynthesisUtterance(text);
  msg.lang = "es-ES";
  speechSynthesis.speak(msg);
}

function showQuestion() {
  const q = questions[currentIndex];
  questionBox.textContent = q.question;
  speak(q.question);
}

startBtn.onclick = () => {
  startBtn.style.display = "none";
  micBtn.disabled = false;
  message.textContent = "Escucha la pregunta y responde con tu voz 💛";
  speak("Hola. Vamos a practicar para tu Primera Eucaristía. ¡Tú puedes!");
  setTimeout(showQuestion, 1500);
};

micBtn.onclick = () => {
  recognition.start();
};

recognition.onresult = async (event) => {
  const spoken = event.results[0][0].transcript;
  evaluate(spoken);
};

async function evaluate(answer) {
  const q = questions[currentIndex];

  try {
    // ✅ relative URL works on Render
    const res = await fetch("/evaluate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        expected: q.expected,
        keyConcepts: q.keyConcepts,
        studentAnswer: answer
      })
    });

    const data = await res.json();

    speak(data.feedback);

    if (data.result !== "correct") {
      missed.push(q);
    }

    currentIndex++;

    if (currentIndex < questions.length) {
      setTimeout(showQuestion, 3000);
    } else {
      finishSession();
    }
  } catch (err) {
    console.error(err);
    speak("Hubo un error, intenta de nuevo más tarde.");
  }
}

function finishSession() {
  if (missed.length === 0) {
    speak("¡Excelente trabajo! Contestaste todo muy bien. ¡Felicidades!");
    questionBox.textContent = "⭐ ¡Todo correcto!";
  } else {
    speak("Vamos a repasar solo lo que necesitamos mejorar. Tú puedes.");
    questionBox.textContent = "Repaso:";
    currentIndex = 0;
    questions.length = 0;
    missed.forEach(q => questions.push(q));
    missed = [];
    setTimeout(showQuestion, 2000);
  }
}
