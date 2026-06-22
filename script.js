const lengthSelect = document.getElementById("length-select");
const aiStartCheckbox = document.getElementById("ai-start-checkbox");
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

function simplifySentence(sentence) {
  const cleaned = sentence
    .trim()
    .replace(/[.?!]*$/, "")
    .replace(/\s+/g, " ");
  const parts = cleaned.split(/,|;|:|\s+a\s+|\s+i\s+|\s+když\s+|\s+protože\s+|\s+že\s+|\s+který\s+|\s+kde\s+|\s+zatímco\s+/i);
  return (parts[0] || cleaned).trim();
}

function extractKeyword(sentence) {
  const words = sentence
    .toLowerCase()
    .replace(/[^a-záčďéěíňóřšťúůýž\s]/gi, "")
    .split(/\s+/)
    .filter(Boolean);

  const stopwords = [
    "který", "která", "které", "které", "protože", "proto", "zatímco", "když", "něco", "někdo",
    "tento", "tato", "tohle", "pak", "poté", "pak", "také", "jeho", "její", "jejich",
  ];

  const important = words.filter((word) => word.length >= 5 && !stopwords.includes(word));
  if (important.length) {
    return important[important.length - 1];
  }
  return "tajemství";
}

function generateAiSentence(playerSentence, isFirst = false) {
  const firstSeeds = [
    "V temné knihovně se probudilo první prastaré vyprávění.",
    "Na prahu nové kapitoly stála záhadná větev příběhu.",
    "Ve světle svíčky se zrodil první obraz z pavučiny slov.",
    "Ticho mezi regály náhle prořízlo ozvěna nové myšlenky.",
    "Do místnosti vstoupila věta jako starý host s prázdným listem.",
  ];

  const continuationTemplates = [
    "Příběh se od toho okamžiku otočil k {WORD} a odhalil další tajemství.",
    "Namísto opakování se objevilo nové drama kolem {WORD}.",
    "Z toho vznikl nový směr, kde hlavním motivem bylo {WORD}.",
    "Celý děj zazářil jinak, když se pozornost přesunula k {WORD}.",
    "Tento obrat vyvolal další kapitolu, ve které hrálo roli {WORD}.",
    "Za rohem se začalo rýsovat jiné téma než to předešlé: {WORD}.",
    "Po této větě se začal vyvíjet nový obraz spojený s {WORD}.",
    "V následujícím okamžiku se soustředění přesunulo na {WORD}.",
    "Vznikla nová vrstva příběhu, jejímž srdcem se stalo {WORD}.",
    "A právě to otevřelo dveře dalšímu dobrodružství souvisejícímu s {WORD}.",
    "Otvřelo se nové okno do světa {WORD}, kde se příběh posunul dál.",
    "Náhle se v příběhu objevilo něco nového, co směřovalo ke {WORD}.",
  ];

  if (isFirst || !playerSentence.trim()) {
    return firstSeeds[Math.floor(Math.random() * firstSeeds.length)];
  }

  const simplified = simplifySentence(playerSentence);
  const keyword = extractKeyword(simplified);
  const template = continuationTemplates[Math.floor(Math.random() * continuationTemplates.length)];
  return template.replace("{WORD}", keyword);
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

function getStartingStatus() {
  if (aiStartCheckbox.checked) {
    return "AI může začít první nebo napište první větu sami.";
  }
  return "Napište svou první větu a AI na ni naváže.";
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
  setStatus(getStartingStatus());
}

function handleTurn() {
  if (story.length === 0 && aiStartCheckbox.checked) {
    const aiSentence = generateAiSentence("", true);
    appendSentence(aiSentence, "ai");
    setStatus("AI začala příběh. Napište svou větu a pokračujte dál.");
    return;
  }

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

  setStatus("AI navázala na váš text. Napište další větu a příběh roste dál.");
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

aiStartCheckbox.addEventListener("change", () => {
  if (story.length > 0) {
    setStatus("Nelze měnit začátek během probíhajícího příběhu. Stiskněte restart.");
    aiStartCheckbox.checked = !aiStartCheckbox.checked;
    return;
  }
  setStatus(getStartingStatus());
});

submitBtn.addEventListener("click", handleTurn);
resetBtn.addEventListener("click", resetGame);

resetGame();
