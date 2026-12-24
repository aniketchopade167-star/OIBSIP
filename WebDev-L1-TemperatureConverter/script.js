const form = document.getElementById("temp-form");
const tempInput = document.getElementById("temp-input");
const fromUnit = document.getElementById("from-unit");
const toUnit = document.getElementById("to-unit");
const swapBtn = document.getElementById("swap-btn");
const clearBtn = document.getElementById("clear-btn");
const copyBtn = document.getElementById("copy-btn");
const statusMsg = document.getElementById("status-msg");

const primaryOut = document.getElementById("primary-out");
const primaryLabel = document.getElementById("primary-label");

const qC = document.getElementById("q-c");
const qF = document.getElementById("q-f");
const qK = document.getElementById("q-k");
const qR = document.getElementById("q-r");

const scalePin = document.getElementById("scale-pin");
const scaleTitle = document.getElementById("scale-title");
const scaleDesc = document.getElementById("scale-desc");

const historyList = document.getElementById("history-list");
const clearHistoryBtn = document.getElementById("clear-history");

const UNIT_META = {
  C: { label: "Celsius", suffix: "°C" },
  F: { label: "Fahrenheit", suffix: "°F" },
  K: { label: "Kelvin", suffix: "K" },
  R: { label: "Rankine", suffix: "°R" }
};

let history = [];

function toCelsius(val, unit) {
  if (unit === "C") return val;
  if (unit === "F") return (val - 32) * (5 / 9);
  if (unit === "K") return val - 273.15;
  return (val - 491.67) * (5 / 9);
}

function fromCelsius(c, unit) {
  if (unit === "C") return c;
  if (unit === "F") return c * (9 / 5) + 32;
  if (unit === "K") return c + 273.15;
  return (c + 273.15) * (9 / 5);
}

function updateScale(c) {
  const clamped = Math.max(-20, Math.min(60, c));
  const pct = ((clamped + 20) / 80) * 100;
  scalePin.style.left = `${pct}%`;
  scaleTitle.textContent = `Current Temperature: ${c.toFixed(2)}°C`;

  if (c < 0) scaleDesc.textContent = "Below freezing point of water.";
  else if (c <= 15) scaleDesc.textContent = "Cool weather.";
  else if (c <= 30) scaleDesc.textContent = "Comfortable room temperature.";
  else if (c <= 45) scaleDesc.textContent = "Warm conditions.";
  else scaleDesc.textContent = "Hot temperature.";
}

function renderHistory() {
  historyList.innerHTML = "";
  if (history.length === 0) {
    historyList.innerHTML = "<li><span>No recent conversions</span></li>";
    return;
  }
  history.forEach((item) => {
    const li = document.createElement("li");
    li.innerHTML = `<span>${item.from} → ${item.to}</span><strong>${item.out}</strong>`;
    historyList.appendChild(li);
  });
}

function calculate(recordHistory = false) {
  const raw = tempInput.value.trim();
  const from = fromUnit.value;
  const to = toUnit.value;

  if (raw === "") {
    statusMsg.textContent = "";
    tempInput.classList.remove("error");
    return;
  }

  const num = Number(raw);
  if (!Number.isFinite(num)) {
    statusMsg.textContent = "Please enter a valid number.";
    tempInput.classList.add("error");
    return;
  }

  const c = toCelsius(num, from);
  if (c < -273.15 - 1e-9) {
    statusMsg.textContent = "Below absolute zero (-273.15°C / 0 K).";
    tempInput.classList.add("error");
    return;
  }

  statusMsg.textContent = "";
  tempInput.classList.remove("error");

  const f = fromCelsius(c, "F");
  const k = Math.max(0, fromCelsius(c, "K"));
  const r = Math.max(0, fromCelsius(c, "R"));
  const targetVal = fromCelsius(c, to);

  qC.textContent = `${c.toFixed(2)} °C`;
  qF.textContent = `${f.toFixed(2)} °F`;
  qK.textContent = `${k.toFixed(2)} K`;
  qR.textContent = `${r.toFixed(2)} °R`;

  primaryOut.textContent = `${targetVal.toFixed(2)} ${UNIT_META[to].suffix}`;
  primaryLabel.textContent = `(${UNIT_META[to].label})`;
  updateScale(c);

  if (recordHistory) {
    history.unshift({
      from: `${num} ${UNIT_META[from].suffix}`,
      to: UNIT_META[to].suffix,
      out: `${targetVal.toFixed(2)} ${UNIT_META[to].suffix}`
    });
    history = history.slice(0, 5);
    renderHistory();
  }
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  calculate(true);
});

tempInput.addEventListener("input", () => calculate(false));
fromUnit.addEventListener("change", () => calculate(false));
toUnit.addEventListener("change", () => calculate(false));

swapBtn.addEventListener("click", () => {
  const temp = fromUnit.value;
  fromUnit.value = toUnit.value;
  toUnit.value = temp;
  calculate(false);
});

clearBtn.addEventListener("click", () => {
  tempInput.value = "";
  statusMsg.textContent = "";
  tempInput.classList.remove("error");
  primaryOut.textContent = "--";
  primaryLabel.textContent = "";
  qC.textContent = "-- °C";
  qF.textContent = "-- °F";
  qK.textContent = "-- K";
  qR.textContent = "-- °R";
  tempInput.focus();
});

copyBtn.addEventListener("click", async () => {
  const text = `${primaryOut.textContent} ${primaryLabel.textContent}`.trim();
  try {
    await navigator.clipboard.writeText(text);
    statusMsg.textContent = `Copied: ${text}`;
  } catch {
    statusMsg.textContent = "Copy failed in browser.";
  }
});

clearHistoryBtn.addEventListener("click", () => {
  history = [];
  renderHistory();
});

// initial sample state
tempInput.value = "25";
calculate(true);