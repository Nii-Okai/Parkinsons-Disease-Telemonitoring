// ── Feature Definitions ──────────────────────────────────────────────────────
// Raw input features: [id, label, description, defaultValue]
// Derived features (test_time_weeks, age_squared, jitter_composite, shimmer_composite)
// are computed automatically from the raw inputs.

const FEATURES = [
  ["age",           "Age",           "Patient age (years)",                        36],
  ["sex",           "Sex",           "0 = female, 1 = male",                       1],
  ["test_time",     "Test Time",     "Days since recruitment",                     5.6431],
  ["motor_UPDRS",   "Motor UPDRS",   "Motor Unified Parkinson's Disease Rating",   28.199],
  ["Jitter_pct",    "Jitter(%)",     "Jitter percentage",                          0.00662],
  ["Jitter_Abs",    "Jitter(Abs)",   "Absolute jitter (seconds)",                  0.000034],
  ["Jitter_RAP",    "Jitter:RAP",    "Relative average perturbation",              0.00401],
  ["Jitter_PPQ5",   "Jitter:PPQ5",   "5-point period perturbation quotient",       0.00317],
  ["Jitter_DDP",    "Jitter:DDP",    "Average absolute jitter difference",         0.01204],
  ["Shimmer",       "Shimmer",       "Local shimmer",                              0.02565],
  ["Shimmer_dB",    "Shimmer(dB)",   "Shimmer in dB",                              0.230],
  ["Shimmer_APQ3",  "Shimmer:APQ3",  "3-point amplitude perturbation quotient",    0.01438],
  ["Shimmer_APQ5",  "Shimmer:APQ5",  "5-point amplitude perturbation quotient",    0.01309],
  ["Shimmer_APQ11", "Shimmer:APQ11", "11-point amplitude perturbation quotient",   0.01662],
  ["Shimmer_DDA",   "Shimmer:DDA",   "Average absolute shimmer difference",        0.04314],
  ["NHR",           "NHR",           "Noise-to-harmonics ratio",                   0.014290],
  ["HNR",           "HNR",           "Harmonics-to-noise ratio (dB)",              21.640],
  ["RPDE",          "RPDE",          "Recurrence period density entropy",          0.41888],
  ["DFA",           "DFA",           "Detrended fluctuation analysis",             0.54842],
  ["PPE",           "PPE",           "Pitch period entropy",                       0.16006],
];

const DERIVED = [
  ["test_time_weeks",   "Test Time (weeks)", "test_time / 7"],
  ["age_squared",       "Age²",              "age²"],
  ["jitter_composite",  "Jitter Composite",  "mean(Jitter%, RAP, PPQ5, DDP)"],
  ["shimmer_composite", "Shimmer Composite", "mean(Shimmer, APQ3, APQ5, APQ11, DDA)"],
];

// Model column order — must match training data exactly
const COLUMN_ORDER = [
  "age", "sex", "test_time", "motor_UPDRS",
  "Jitter_pct", "Jitter_Abs", "Jitter_RAP", "Jitter_PPQ5", "Jitter_DDP",
  "Shimmer", "Shimmer_dB", "Shimmer_APQ3", "Shimmer_APQ5", "Shimmer_APQ11", "Shimmer_DDA",
  "NHR", "HNR", "RPDE", "DFA", "PPE",
  "test_time_weeks", "age_squared", "jitter_composite", "shimmer_composite",
];


// ── DOM Builder ───────────────────────────────────────────────────────────────

function buildGrids() {
  // Raw input fields
  const grid = document.getElementById("paramsGrid");
  FEATURES.forEach(([id, label, desc, def]) => {
    const div = document.createElement("div");
    div.className = "param-field";
    div.innerHTML = `
      <div class="param-label" title="${desc}">${label}</div>
      <input type="number" id="feat_${id}" value="${def}" step="any"
             oninput="updateDerived(); updatePayloadPreview();" />
      <div class="param-desc">${desc}</div>
    `;
    grid.appendChild(div);
  });

  // Derived (read-only) fields
  const derivedGrid = document.getElementById("derivedGrid");
  DERIVED.forEach(([id, label, formula]) => {
    const div = document.createElement("div");
    div.className = "param-field";
    div.innerHTML = `
      <div class="param-label">
        ${label}
        <span style="color:var(--accent);font-size:8px">AUTO</span>
      </div>
      <input type="number" id="feat_${id}" readonly tabindex="-1"
             style="opacity:0.5;cursor:not-allowed;border-style:dashed;" />
      <div class="param-desc">= ${formula}</div>
    `;
    derivedGrid.appendChild(div);
  });
}


// ── Helpers ───────────────────────────────────────────────────────────────────

function getFloat(id) {
  const v = document.getElementById(`feat_${id}`).value;
  return v === "" ? 0 : parseFloat(v);
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}


// ── Derived Feature Computation ───────────────────────────────────────────────

function updateDerived() {
  const age       = getFloat("age");
  const test_time = getFloat("test_time");
  const j_pct     = getFloat("Jitter_pct");
  const j_rap     = getFloat("Jitter_RAP");
  const j_ppq5    = getFloat("Jitter_PPQ5");
  const j_ddp     = getFloat("Jitter_DDP");
  const sh        = getFloat("Shimmer");
  const sh_apq3   = getFloat("Shimmer_APQ3");
  const sh_apq5   = getFloat("Shimmer_APQ5");
  const sh_apq11  = getFloat("Shimmer_APQ11");
  const sh_dda    = getFloat("Shimmer_DDA");

  document.getElementById("feat_test_time_weeks").value   = (test_time / 7).toFixed(6);
  document.getElementById("feat_age_squared").value       = (age ** 2).toFixed(2);
  document.getElementById("feat_jitter_composite").value  = ((j_pct + j_rap + j_ppq5 + j_ddp) / 4).toFixed(8);
  document.getElementById("feat_shimmer_composite").value = ((sh + sh_apq3 + sh_apq5 + sh_apq11 + sh_dda) / 5).toFixed(8);
}


// ── Payload ───────────────────────────────────────────────────────────────────

function getRawMap() {
  const m = {};
  FEATURES.forEach(([id]) => (m[id] = getFloat(id)));
  updateDerived();
  DERIVED.forEach(([id]) => (m[id] = getFloat(id)));
  return m;
}

function buildPayload() {
  const m = getRawMap();
  const row = COLUMN_ORDER.map((col) => m[col] ?? 0);
  return { data: [row] };
}

function loadPreset(name) {
  if (name === "default") {
    FEATURES.forEach(([id, , , def]) => {
      document.getElementById(`feat_${id}`).value = def;
    });
  } else if (name === "clear") {
    FEATURES.forEach(([id]) => {
      document.getElementById(`feat_${id}`).value = 0;
    });
  }
  updateDerived();
  updatePayloadPreview();
}


// ── Payload Preview ───────────────────────────────────────────────────────────

function updatePayloadPreview() {
  const preview = document.getElementById("payloadPreview");
  if (preview.classList.contains("open")) {
    preview.textContent = JSON.stringify(buildPayload(), null, 2);
  }
}

function togglePayload() {
  const preview = document.getElementById("payloadPreview");
  const btn = document.querySelector(".payload-toggle");
  preview.classList.toggle("open");
  btn.textContent = preview.classList.contains("open")
    ? "▼ Hide request payload"
    : "▶ Preview request payload";
  updatePayloadPreview();
}


// ── API Call ──────────────────────────────────────────────────────────────────

async function runPrediction() {
  const url = document.getElementById("endpointUrl").value.trim();
  if (!url) { showError("Please enter a proxy URL."); return; }

  const btn = document.getElementById("runBtn");
  btn.classList.add("loading");
  btn.disabled = true;

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(buildPayload()),
    });

    if (!response.ok) {
      const txt = await response.text().catch(() => "");
      throw new Error(`HTTP ${response.status}: ${txt || response.statusText}`);
    }

    showSuccess(await response.json());
  } catch (err) {
    showError(err.message);
  } finally {
    btn.classList.remove("loading");
    btn.disabled = false;
  }
}


// ── Result Rendering ──────────────────────────────────────────────────────────

function showSuccess(json) {
  const section    = document.getElementById("resultSection");
  const dot        = document.getElementById("statusDot");
  const statusText = document.getElementById("statusText");
  const body       = document.getElementById("resultBody");
  const ts         = document.getElementById("resultTimestamp");

  dot.className        = "status-dot success";
  statusText.textContent = "200 OK";
  ts.textContent       = new Date().toLocaleTimeString();

  // Parse prediction value from common Azure ML response shapes
  let predValue = null;
  if (Array.isArray(json))                predValue = json[0];
  else if (json.result   !== undefined)   predValue = json.result;
  else if (json.predictions)              predValue = Array.isArray(json.predictions) ? json.predictions[0] : json.predictions;
  else if (json.output)                   predValue = Array.isArray(json.output)      ? json.output[0]      : json.output;

  let predHtml = "";
  if (predValue !== null && predValue !== undefined) {
    const isPositive = predValue == 1 || predValue === true || (typeof predValue === "number" && predValue >= 0.5);
    const scoreClass = isPositive ? "positive" : "negative";
    const label      = isPositive ? "Parkinson's Detected" : "No Detection";
    const desc       = isPositive
      ? "The model predicts indicators consistent with Parkinson's disease. Please consult a medical professional."
      : "The model does not predict Parkinson's disease indicators based on the provided features.";

    predHtml = `
      <div class="prediction-display">
        <div class="prediction-score ${scoreClass}">
          ${typeof predValue === "number" ? predValue.toFixed(2) : predValue}
        </div>
        <div class="prediction-info">
          <h3>${label}</h3>
          <p>${desc}</p>
        </div>
      </div>`;
  }

  body.innerHTML = predHtml + `<div class="raw-output">${escapeHtml(JSON.stringify(json, null, 2))}</div>`;
  section.classList.add("visible");
  section.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function showError(msg) {
  const section    = document.getElementById("resultSection");
  const dot        = document.getElementById("statusDot");
  const statusText = document.getElementById("statusText");
  const body       = document.getElementById("resultBody");
  const ts         = document.getElementById("resultTimestamp");

  dot.className          = "status-dot error";
  statusText.textContent = "Error";
  ts.textContent         = new Date().toLocaleTimeString();
  body.innerHTML         = `<div class="error-msg">⚠ ${escapeHtml(msg)}</div>`;
  section.classList.add("visible");
  section.scrollIntoView({ behavior: "smooth", block: "nearest" });
}


// ── Init ──────────────────────────────────────────────────────────────────────

buildGrids();
updateDerived();