// Glow Diary: profile validation, quiz scoring, skincare analysis, and report export.
const facts = [
  "Skin is the body's largest organ.",
  "Sunscreen helps prevent premature aging.",
  "Hydration improves skin health.",
  "Vitamin C brightens skin tone.",
  "A gentle routine followed daily is better than an intense routine used rarely.",
  "Moisturizer supports the skin barrier in every season."
];

const products = {
  Low: {
    Cleanser: { name: "Simple Face Wash", icon: "🫧", description: "A gentle, budget-friendly cleanser for daily use." },
    Serum: { name: "Minimalist Niacinamide", icon: "💧", description: "Helps balance oil, pores, and uneven texture." },
    Moisturizer: { name: "Pond's Super Light Gel", icon: "🧴", description: "Light hydration with a fresh gel feel." },
    Sunscreen: { name: "Lakme SPF 50", icon: "☀️", description: "Daily sun protection for a practical routine." },
    Mask: { name: "Aloe Vera Gel Mask", icon: "🌿", description: "Cooling weekly care for calm, hydrated skin." }
  },
  Medium: {
    Cleanser: { name: "Cetaphil Gentle Cleanser", icon: "🫧", description: "Mild cleanser that respects the skin barrier." },
    Serum: { name: "Minimalist Vitamin C", icon: "🍊", description: "Brightening support for glow and uneven tone." },
    Moisturizer: { name: "Cetaphil Moisturizer", icon: "🧴", description: "Reliable nourishment for soft, comfortable skin." },
    Sunscreen: { name: "Aqualogica SPF 50", icon: "☀️", description: "Hydrating SPF for daily broad protection." },
    Mask: { name: "Dot & Key Mask", icon: "🌸", description: "Weekly boost for a polished skincare ritual." }
  },
  High: {
    Cleanser: { name: "CeraVe Cleanser", icon: "🫧", description: "Ceramide-rich cleansing for a premium barrier routine." },
    Serum: { name: "La Roche Posay Serum", icon: "💎", description: "Targeted treatment support for refined skin care." },
    Moisturizer: { name: "Clinique Moisture Surge", icon: "🧴", description: "Plush hydration with a smooth, fresh finish." },
    Sunscreen: { name: "ISDIN SPF 50", icon: "☀️", description: "Elegant high-protection sunscreen for daily wear." },
    Mask: { name: "Laneige Sleeping Mask", icon: "🌙", description: "Overnight hydration for a soft morning glow." }
  }
};

const planner = [
  { day: "Monday", focus: "Basic Care", icon: "🧼", note: "Cleanse, moisturize, and protect with SPF." },
  { day: "Tuesday", focus: "Hydration", icon: "💧", note: "Layer moisturizer and drink enough water." },
  { day: "Wednesday", focus: "Exfoliation", icon: "✨", note: "Use gentle exfoliation only if your skin tolerates it." },
  { day: "Thursday", focus: "Repair", icon: "🛡️", note: "Focus on barrier care and soothing ingredients." },
  { day: "Friday", focus: "Face Mask", icon: "🌸", note: "Use your recommended mask for a weekly glow boost." },
  { day: "Saturday", focus: "Recovery", icon: "🌿", note: "Keep routine simple and calming." },
  { day: "Sunday", focus: "Hydration Day", icon: "🫶", note: "Reset with hydration and good sleep." }
];

let lastReport = null;
let lastQuizType = "";

const $ = (id) => document.getElementById(id);

document.addEventListener("DOMContentLoaded", () => {
  $("skinFact").textContent = facts[Math.floor(Math.random() * facts.length)];
  renderPlanner();
  bindEvents();
});

function bindEvents() {
  $("quizBtn").addEventListener("click", calculateQuiz);
  $("acceptTypeBtn").addEventListener("click", acceptEstimatedType);
  $("generateBtn").addEventListener("click", generateRecommendations);
  $("downloadBtn").addEventListener("click", downloadReport);
  $("resetBtn").addEventListener("click", resetApp);
  $("exitBtn").addEventListener("click", exitApp);
}

function getProfile() {
  return {
    name: $("userName").value.trim(),
    age: Number($("age").value.trim()),
    skinType: $("skinType").value,
    concern: $("concern").value,
    budget: $("budget").value
  };
}

function validateProfile(profile) {
  clearErrors();
  let valid = true;

  if (!profile.name) {
    setError("nameError", "Please enter your name.");
    valid = false;
  }

  if (!profile.age || Number.isNaN(profile.age)) {
    setError("ageError", "Age must be numeric.");
    valid = false;
  } else if (profile.age < 10 || profile.age > 80) {
    setError("ageError", "Please enter an age between 10 and 80.");
    valid = false;
  }

  if (!profile.skinType) {
    setError("skinTypeError", "Please choose a skin type or accept the quiz result.");
    valid = false;
  }

  if (!profile.concern) {
    setError("concernError", "Please choose your main concern.");
    valid = false;
  }

  if (!profile.budget) {
    setError("budgetError", "Please choose a budget.");
    valid = false;
  }

  return valid;
}

function clearErrors() {
  ["nameError", "ageError", "skinTypeError", "concernError", "budgetError", "quizError"].forEach((id) => {
    $(id).textContent = "";
  });
}

function setError(id, message) {
  $(id).textContent = message;
}

function calculateQuiz(shouldClearErrors = true) {
  const mapping = [
    { name: "q1", type: "Oily" },
    { name: "q2", type: "Dry" },
    { name: "q3", type: "Sensitive" },
    { name: "q4", type: "Dry" },
    { name: "q5", type: "Combination" }
  ];
  const scores = { Oily: 0, Dry: 0, Combination: 0, Sensitive: 0 };

  if (shouldClearErrors) {
    clearErrors();
  }

  for (const item of mapping) {
    const selected = document.querySelector(`input[name="${item.name}"]:checked`);
    if (!selected) {
      setError("quizError", "Please answer all quiz questions before calculating.");
      return "";
    }

    const points = selected.value === "yes" ? 2 : selected.value === "sometimes" ? 1 : 0;
    scores[item.type] += points;

    if (item.name === "q1" && selected.value !== "no") scores.Combination += 0.5;
    if (item.name === "q4" && selected.value !== "no") scores.Combination += 0.5;
  }

  lastQuizType = Object.keys(scores).reduce((winner, type) => (scores[type] > scores[winner] ? type : winner), "Oily");
  $("quizResult").textContent = `Estimated Skin Type: ${lastQuizType}`;
  return lastQuizType;
}

function acceptEstimatedType() {
  const estimated = lastQuizType || calculateQuiz();
  if (estimated) {
    $("skinType").value = estimated;
    $("skinTypeError").textContent = "";
  }
}

function generateRecommendations() {
  const profile = getProfile();
  const isProfileValid = validateProfile(profile);
  const quizType = lastQuizType || calculateQuiz(false);

  if (!isProfileValid || !quizType) {
    document.querySelector(".error:not(:empty)")?.scrollIntoView({ behavior: "smooth", block: "center" });
    return;
  }

  const recommendation = buildRecommendation(profile, quizType || profile.skinType);
  lastReport = recommendation;
  renderResults(recommendation);
  $("downloadBtn").disabled = false;
  $("resultsPanel").scrollIntoView({ behavior: "smooth", block: "start" });
}

function buildRecommendation(profile, quizType) {
  const selectedProducts = products[profile.budget];
  const treatment = getTreatment(profile);
  const ageAdvice = getAgeAdvice(profile.age);
  const analysis = getAnalysisText(profile, quizType);
  const score = calculateScore(profile, quizType);
  const status = getScoreStatus(score);
  const tips = buildTips(profile);

  return {
    profile,
    quizType,
    analysis,
    treatment,
    ageAdvice,
    score,
    status,
    tips,
    morning: [
      routineStep("Cleanser", selectedProducts.Cleanser.name, skinTypeReason(profile.skinType)),
      routineStep("Treatment Serum", treatment.morning, treatment.reason),
      routineStep("Moisturizer", selectedProducts.Moisturizer.name, "Locks in hydration and supports your skin barrier."),
      routineStep("SPF 50 Sunscreen", selectedProducts.Sunscreen.name, "Protects from tanning, pigmentation, and premature aging.")
    ],
    night: [
      routineStep("Cleanser", selectedProducts.Cleanser.name, "Removes sunscreen, oil, and impurities before sleep."),
      routineStep("Treatment Serum", treatment.night, treatment.nightReason),
      routineStep("Moisturizer", selectedProducts.Moisturizer.name, "Helps repair and replenish skin overnight.")
    ],
    products: Object.entries(selectedProducts).map(([category, item]) => ({
      category,
      ...item,
      description: personalizeProductDescription(category, item.description, profile)
    })),
    planner
  };
}

function routineStep(category, product, reason) {
  return { category, product, reason };
}

function getTreatment(profile) {
  const byConcern = {
    Acne: {
      morning: "Niacinamide or salicylic acid support",
      night: "Gentle acne-control serum",
      reason: "Balances excess oil and helps reduce active breakouts.",
      nightReason: "Targets clogged pores while keeping the routine gentle."
    },
    Pigmentation: {
      morning: "Vitamin C brightening serum",
      night: "Niacinamide or alpha arbutin support",
      reason: "Supports brighter tone and works well under sunscreen.",
      nightReason: "Helps improve uneven tone over time."
    },
    "Anti-Aging": {
      morning: "Antioxidant serum",
      night: profile.age >= 30 ? "Beginner retinol or peptide serum" : "Barrier-support serum",
      reason: "Defends skin from environmental stress.",
      nightReason: "Supports firmness, texture, and smoother-looking skin."
    },
    None: {
      morning: profile.age >= 20 ? "Vitamin C glow serum" : "Hydrating serum",
      night: "Barrier repair serum",
      reason: "Maintains healthy glow without overcomplicating the routine.",
      nightReason: "Keeps skin calm, hydrated, and balanced."
    }
  };

  return byConcern[profile.concern];
}

function getAgeAdvice(age) {
  if (age < 20) {
    return "Under 20: Focus on basic skincare with a gentle cleanser, moisturizer, and sunscreen. This protects the skin barrier without overwhelming young skin.";
  }
  if (age <= 30) {
    return "20-30: Add Vitamin C in the morning to brighten skin tone, support glow, and strengthen daily antioxidant protection.";
  }
  if (age <= 40) {
    return "30-40: Introduce retinol slowly at night to support texture, fine lines, and renewal while keeping moisturizer consistent.";
  }
  return "40+: Peptides and anti-aging support help improve firmness, comfort, and barrier strength alongside daily SPF.";
}

function getAnalysisText(profile, quizType) {
  const match = quizType === profile.skinType
    ? "Your quiz result matches your selected type, so the plan is strongly aligned."
    : `Your quiz suggested ${quizType}, while your profile says ${profile.skinType}; the plan balances both signals.`;
  return `${profile.name}, your ${profile.budget.toLowerCase()} budget routine focuses on ${profile.concern.toLowerCase()} care for ${profile.skinType.toLowerCase()} skin. ${match}`;
}

function skinTypeReason(type) {
  const reasons = {
    Oily: "A light, non-stripping cleanse helps control shine without rebound oiliness.",
    Dry: "A gentle cleanse protects natural oils and prevents tightness.",
    Combination: "Balanced cleansing supports oily and dry zones together.",
    Sensitive: "Low-irritation cleansing keeps the barrier calm."
  };
  return reasons[type];
}

function personalizeProductDescription(category, description, profile) {
  if (category === "Serum") {
    return `${description} Chosen for ${profile.concern.toLowerCase()} support.`;
  }
  if (category === "Mask") {
    return `${description} Ideal for the Friday planner step.`;
  }
  if (category === "Sunscreen") {
    return `${description} Essential for every skin type, especially with ${profile.concern.toLowerCase()} concerns.`;
  }
  return description;
}

function calculateScore(profile, quizType) {
  let score = 74;

  if (profile.concern === "None") score += 10;
  if (profile.concern === "Acne") score -= 7;
  if (profile.concern === "Pigmentation") score -= 5;
  if (profile.concern === "Anti-Aging") score -= profile.age >= 35 ? 4 : 2;

  if (profile.skinType === quizType) score += 8;
  else score -= 4;

  if (profile.age < 20) score += 4;
  if (profile.age >= 20 && profile.age <= 30) score += 6;
  if (profile.age > 40) score -= 2;

  if (profile.budget === "High") score += 4;
  if (profile.budget === "Medium") score += 2;

  return Math.max(45, Math.min(98, score));
}

function getScoreStatus(score) {
  if (score >= 90) {
    return { label: "Excellent", suggestion: "Maintain consistency and never skip SPF." };
  }
  if (score >= 75) {
    return { label: "Good", suggestion: "Your plan is strong; improve with steady sleep and hydration." };
  }
  if (score >= 60) {
    return { label: "Average", suggestion: "Stay consistent and avoid adding too many actives at once." };
  }
  return { label: "Needs Improvement", suggestion: "Begin with cleanser, moisturizer, and SPF before adding treatments." };
}

function buildTips(profile) {
  const dos = [
    "Drink enough water",
    "Apply sunscreen daily",
    "Follow skincare routine",
    "Sleep properly",
    "Eat healthy food"
  ];
  const donts = [
    "Sleep with makeup",
    "Skip moisturizer",
    "Over-exfoliate",
    "Pick acne",
    "Ignore sunscreen"
  ];

  const concernTips = {
    Acne: {
      do: "Use non-comedogenic products and keep pillow covers clean",
      dont: "Layer strong acne actives without patch testing"
    },
    Pigmentation: {
      do: "Reapply sunscreen when outdoors for better tone protection",
      dont: "Use brightening serums without daily SPF"
    },
    "Anti-Aging": {
      do: "Introduce retinol or peptides slowly at night",
      dont: "Mix too many anti-aging actives in one routine"
    },
    None: {
      do: "Keep your routine simple and consistent",
      dont: "Change products too frequently"
    }
  };

  dos.push(concernTips[profile.concern].do);
  donts.push(concernTips[profile.concern].dont);
  return { dos, donts };
}

function renderResults(data) {
  $("emptyState").classList.add("hidden");
  $("resultsContent").classList.remove("hidden");
  $("analysisTitle").textContent = `${data.profile.skinType} Skin Glow Plan`;
  $("analysisText").textContent = data.analysis;
  $("scoreNumber").textContent = data.score;
  $("scoreStatus").textContent = data.status.label;
  $("scoreSuggestion").textContent = data.status.suggestion;
  $("ageRecommendation").textContent = data.ageAdvice;
  $("progressFill").style.width = `${data.score}%`;
  document.querySelector(".score-dial").style.background = `conic-gradient(var(--rose) ${data.score * 3.6}deg, rgba(255,255,255,0.5) 0deg)`;

  renderRoutine("morningRoutine", data.morning);
  renderRoutine("nightRoutine", data.night);
  renderProducts(data.products);
  renderTips(data.tips);
}

function renderRoutine(containerId, routine) {
  $(containerId).innerHTML = routine.map((item, index) => `
    <div class="routine-step">
      <div class="step-number">${index + 1}</div>
      <div>
        <strong>${item.category}: ${item.product}</strong>
        <span>${item.reason}</span>
      </div>
    </div>
  `).join("");
}

function renderProducts(items) {
  $("productGallery").innerHTML = items.map((item) => `
    <article class="product-card">
      <div class="product-icon">${item.icon}</div>
      <span class="category-pill">${item.category}</span>
      <strong>${item.name}</strong>
      <span>${item.description}</span>
    </article>
  `).join("");
}

function renderTips(tips) {
  $("dosList").innerHTML = tips.dos.map((tip) => `<li>${tip}</li>`).join("");
  $("dontsList").innerHTML = tips.donts.map((tip) => `<li>${tip}</li>`).join("");
}

function renderPlanner() {
  $("plannerGrid").innerHTML = planner.map((item) => `
    <article class="planner-card">
      <em>${item.icon}</em>
      <strong>${item.day}</strong>
      <span>${item.focus}</span>
      <span>${item.note}</span>
    </article>
  `).join("");
}

function downloadReport() {
  if (!lastReport) return;

  const report = createReportText(lastReport);
  const blob = new Blob([report], { type: "text/plain" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "GlowDiary_Report.txt";
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function createReportText(data) {
  const section = (title, lines) => `${title}\n${"-".repeat(title.length)}\n${lines.join("\n")}\n`;
  return [
    "Glow Diary Report",
    "Your Personal Skincare Companion",
    "",
    section("User Information", [
      `Name: ${data.profile.name}`,
      `Age: ${data.profile.age}`,
      `Selected Skin Type: ${data.profile.skinType}`,
      `Quiz Result: ${data.quizType}`,
      `Main Concern: ${data.profile.concern}`,
      `Budget: ${data.profile.budget}`
    ]),
    section("Skin Analysis", [data.analysis, data.ageAdvice]),
    section("Morning Routine", data.morning.map((item, index) => `${index + 1}. ${item.category}: ${item.product} - ${item.reason}`)),
    section("Night Routine", data.night.map((item, index) => `${index + 1}. ${item.category}: ${item.product} - ${item.reason}`)),
    section("Product Recommendations", data.products.map((item) => `${item.category}: ${item.name} - ${item.description}`)),
    section("Weekly Planner", data.planner.map((item) => `${item.day}: ${item.focus} - ${item.note}`)),
    section("Skin Health Score", [`Score: ${data.score}/100`, `Status: ${data.status.label}`, `Suggestion: ${data.status.suggestion}`]),
    section("Do's", data.tips.dos.map((tip) => `✓ ${tip}`)),
    section("Don'ts", data.tips.donts.map((tip) => `✗ ${tip}`))
  ].join("\n");
}

function resetApp() {
  $("profileForm").reset();
  document.querySelectorAll('input[type="radio"]').forEach((input) => {
    input.checked = false;
  });
  clearErrors();
  lastReport = null;
  lastQuizType = "";
  $("quizResult").textContent = "Estimated Skin Type: Not calculated yet";
  $("emptyState").classList.remove("hidden");
  $("resultsContent").classList.add("hidden");
  $("downloadBtn").disabled = true;
  $("progressFill").style.width = "0%";
  renderPlanner();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function exitApp() {
  const shouldExit = window.confirm("Are you sure you want to exit Glow Diary?");
  if (shouldExit) {
    $("appShell").classList.add("hidden");
    $("exitScreen").classList.remove("hidden");
  }
}
