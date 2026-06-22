const lengthSelect = document.getElementById("length-select");
const sentenceInput = document.getElementById("sentence-input");
const submitBtn = document.getElementById("submit-btn");
const resetBtn = document.getElementById("reset-btn");
const statusText = document.getElementById("status-text");
const storyLines = document.getElementById("story-lines");
const progressCount = document.getElementById("progress-count");
const finalStoryWrapper = document.getElementById("final-story");
const finalText = document.getElementById("final-text");

let maxLines = Number(lengthSelect.value);
let currentLines = 0;
let story = [];
let playerTurn = true;

function updateProgress() {
  progressCount.textContent = `${currentLines} / ${maxLines} vět`;
}

function setStatus(message) {
  statusText.textContent = `Stav: ${message}`;
}

function renderStoryList() {
  storyLines.innerHTML = "";
  if (story.length === 0) {
    const placeholder = document.createElement("p");
    placeholder.className = "empty-state";
    placeholder.textContent = "Zde se objeví vaše věty a věty AI.";
    storyLines.appendChild(placeholder);
    return;
  }

  story.forEach((item, index) => {
    const line = document.createElement("p");
    line.className = item.author === "player" ? "player-sentence" : "ai-sentence";
    line.textContent = `${index + 1}. ${item.text}`;
    storyLines.appendChild(line);
  });
}

function generateAiSentence(playerSentence) {
  const seeds = [
    "A pak z knihovny vyletěl první papír skrytý ve stínech.",
    "V srdci tiché uličky se ozvalo šelestání stránek.",
    "Za starými regály se zasmál slabý hlas dobrodružství.",
    "Na konci chodby stál muž s perem a prázdným listem.",
    "Do místnosti vplula vůně pryskyřice a nových kapitol.",
    "Jeho slova měla stejný tón jako strom vetknutý do pergamenu.",
    "V dálce se ozval zvuk starého budíku ukazujícího směr osudu.",
    "Okamžik ticha rozechvělo ostře napsané slovo v paměti knihy.",
    "Větru v obálce byly vryty tajemství další věty.",
    "Na kraji stolu spočívalo prázdné místo pro další větu.",
  ];

  const base = seeds[Math.floor(Math.random() * seeds.length)];
  const trimmed = playerSentence.trim().replace(/\.+$/, "");
  const endPhrase = trimmed.length ? ` Následně ${trimmed.toLowerCase()}.` : ""
  return `${base}${endPhrase}`;
}

function appendSentence(text, author) {
  story.push({ text, author });
  currentLines += 1;
  updateProgress();
  renderStoryList();
}

function finishStory() {
  const fullText = story.map((item) => item.text).join("\n\n");
  finalText.textContent = fullText;
  finalStoryWrapper.classList.remove("hidden");
  setStatus("Příběh je hotový. Přečtěte si ho níže nebo restartujte.");
  sentenceInput.disabled = true;
  submitBtn.disabled = true;
}

function resetGame() {
  maxLines = Number(lengthSelect.value);
  currentLines = 0;
  story = [];
  playerTurn = true;
  sentenceInput.disabled = false;
  submitBtn.disabled = false;
  sentenceInput.value = "";
  finalStoryWrapper.classList.add("hidden");
  finalText.textContent = "";
  updateProgress();
  renderStoryList();
  setStatus("Čeká na první větu.");
}

function handleTurn() {
  const sentence = sentenceInput.value.trim();
  if (!sentence) {
    setStatus("Prosím napište svou větu před pokračováním.");
    return;
  }

  if (currentLines >= maxLines) {
    finishStory();
    return;
  }

  appendSentence(sentence, "player");
  sentenceInput.value = "";

  if (currentLines >= maxLines) {
    finishStory();
    return;
  }

  const aiSentence = generateAiSentence(sentence);
  appendSentence(aiSentence, "ai");

  if (currentLines >= maxLines) {
    finishStory();
    return;
  }

  setStatus("AI napsala další větu. Napište svou další větu.");
}

lengthSelect.addEventListener("change", () => {
  if (story.length > 0) {
    setStatus("Nelze změnit délku během běhu příběhu. Stiskněte restart.");
    lengthSelect.value = maxLines;
    return;
  }
  maxLines = Number(lengthSelect.value);
  updateProgress();
});

submitBtn.addEventListener("click", handleTurn);
resetBtn.addEventListener("click", resetGame);

resetGame();
