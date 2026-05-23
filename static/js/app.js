/* GradeGuard — Frontend JS */

// Set footer year
document.getElementById("year") && (document.getElementById("year").textContent = new Date().getFullYear());

// Assignment toggle
function setAssignment(val) {
  document.getElementById("assignments").value = val;
  document.getElementById("btn-yes").classList.toggle("active", val === 1);
  document.getElementById("btn-no").classList.toggle("active",  val === 0);
}

// Session history
const history = [];

function addToHistory(label, confidence, data) {
  history.unshift({ label, confidence, data, time: new Date() });

  const list = document.getElementById("history-list");
  if (history.length === 1) list.innerHTML = ""; // clear placeholder

  const item = document.createElement("div");
  item.className = "history-item";
  const isPass = label === "Pass";
  const timeStr = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  item.innerHTML = `
    <div>
      <span class="hi-label ${isPass ? "pass" : "risk"}">${isPass ? "✅" : "⚠️"} ${label}</span>
      <span style="margin-left:12px;font-size:0.8rem;">Study: ${data.study_hours_per_week}h/wk · Attendance: ${data.attendance_percentage}%</span>
    </div>
    <div style="text-align:right;">
      <strong>${confidence}%</strong> confidence<br>
      <small>${timeStr}</small>
    </div>`;

  list.prepend(item);
}

// Main prediction function
async function submitPrediction() {
  // Collect values
  const study     = parseFloat(document.getElementById("study_hours").value);
  const attend    = parseFloat(document.getElementById("attendance").value);
  const assign    = parseInt(document.getElementById("assignments").value);
  const ca        = parseFloat(document.getElementById("ca_score").value);
  const sleep     = parseFloat(document.getElementById("sleep_hours").value);
  const errBanner = document.getElementById("error-banner");

  // Client-side validation
  const errors = [];
  if (isNaN(study)  || study  < 0 || study  > 24)  errors.push("Enter valid study hours (0–24).");
  if (isNaN(attend) || attend < 0 || attend > 100)  errors.push("Enter valid attendance (0–100%).");
  if (isNaN(ca)     || ca     < 0 || ca     > 100)  errors.push("Enter valid CA score (0–100).");
  if (isNaN(sleep)  || sleep  < 0 || sleep  > 12)   errors.push("Enter valid sleep hours (0–12).");

  if (errors.length) {
    errBanner.innerHTML = errors.join("<br>");
    errBanner.classList.remove("d-none");
    errBanner.scrollIntoView({ behavior: "smooth", block: "center" });
    return;
  }

  errBanner.classList.add("d-none");

  // Loading state
  const btn     = document.getElementById("predict-btn");
  const btnText = document.getElementById("btn-text");
  const spinner = document.getElementById("btn-spinner");
  btn.disabled  = true;
  btnText.classList.add("d-none");
  spinner.classList.remove("d-none");

  const payload = {
    study_hours_per_week:  study,
    attendance_percentage: attend,
    assignments_submitted: assign,
    average_CA_score:      ca,
    avg_sleep_hours:       sleep,
  };

  try {
    const res  = await fetch("/predict", {
      method:  "POST",
      headers: { "Content-Type": "application/json" },
      body:    JSON.stringify(payload),
    });
    const data = await res.json();

    if (!data.success) {
      errBanner.innerHTML = (data.errors || ["Unknown error"]).join("<br>");
      errBanner.classList.remove("d-none");
      return;
    }

    showResult(data, payload);
    addToHistory(data.label, data.confidence, payload);

  } catch (err) {
    errBanner.innerHTML = "Network error — please try again.";
    errBanner.classList.remove("d-none");
  } finally {
    btn.disabled = false;
    btnText.classList.remove("d-none");
    spinner.classList.add("d-none");
  }
}

function showResult(data, payload) {
  const isPass = data.label === "Pass";

  document.getElementById("result-icon").textContent      = isPass ? "🏆" : "⚠️";
  const labelEl = document.getElementById("result-label");
  labelEl.textContent  = isPass ? "Likely to Pass" : "At Risk of Failing";
  labelEl.className    = `result-label mt-3 ${isPass ? "pass" : "risk"}`;

  const confEl = document.getElementById("confidence-display");
  confEl.textContent   = `${data.confidence}% confidence`;
  confEl.className     = `confidence-ring mt-2 ${isPass ? "pass" : "risk"}`;

  document.getElementById("result-sub").textContent = isPass
    ? "Based on your inputs, you are on track for a passing semester. Keep it up!"
    : "Based on your inputs, you may be at risk. Review the tips below and take action now.";

  const tipsSection = document.getElementById("tips-section");
  const tipsList    = document.getElementById("tips-list");
  if (data.tips && data.tips.length > 0) {
    tipsList.innerHTML = data.tips.map(t => `<li>${t}</li>`).join("");
    tipsSection.classList.remove("d-none");
  } else {
    tipsSection.classList.add("d-none");
  }

  const modal = new bootstrap.Modal(document.getElementById("resultModal"));
  modal.show();
}

function tryAgain() {
  bootstrap.Modal.getInstance(document.getElementById("resultModal")).hide();
  document.getElementById("predict-form").scrollIntoView({ behavior: "smooth" });
}
