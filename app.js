const ONBOARDING_SCREENS = [
  "onboarding_last_contact",
  "onboarding_hardest_part",
  "onboarding_goal",
];

const SCREEN_ORDER = [
  "welcome",
  ...ONBOARDING_SCREENS,
  "insight",
  "plan_result",
  "home",
  "intervention",
  "journal",
];

const JOURNAL_STORAGE_KEY = "heartthrobs.journalDraft";
const STREAK_STORAGE_KEY = "heartthrobs.streakStartDate";

const state = {
  screen: "welcome",
  onboarding: {
    lastContact: null,
    hardestPart: null,
    mainGoal: null,
  },
  intervention: {
    isCountingDown: false,
    isComplete: false,
    isShowingReason: false,
    reasonIndex: 0,
    remainingSeconds: 60,
  },
  journalDraft: "",
  returnScreen: "home",
  streakStartDate: null,
};

let interventionTimerId = null;

const INTERVENTION_REASONS = [
  "You broke up for a reason.",
  "You are missing the connection, not the confusion.",
  "If reaching out brought peace, you wouldn't be here fighting the urge.",
  "You do not need one more disappointing reply.",
  "This feeling is real, but it is not a command.",
];

const BREATHING_AFFIRMATIONS = [
  "This feeling is real, but it will pass.",
  "You do not need to act on this right now.",
  "Missing them is not a reason to reach out.",
  "You can want them and still choose yourself.",
];

const screenElements = Object.fromEntries(
  SCREEN_ORDER.map((screen) => [
    screen,
    document.getElementById(`screen-${screen}`),
  ]),
);

const navBackButton = document.getElementById("nav-back");
const progressShell = document.getElementById("progress-shell");
const progressFill = document.getElementById("progress-fill");
const nextButtons = document.querySelectorAll("[data-next-screen]");
const answerButtons = document.querySelectorAll("[data-answer-key]");
const planTitle = document.getElementById("plan-title");
const planSummary = document.getElementById("plan-summary");
const planPoints = document.getElementById("plan-points");
const interventionTitle = document.getElementById("intervention-title");
const interventionIntro = document.getElementById("intervention-intro");
const interventionCopy = document.getElementById("intervention-copy");
const countdownValue = document.getElementById("countdown-value");
const interventionActions = document.getElementById("intervention-actions");
const interventionReasonPanel = document.getElementById("intervention-reason-panel");
const interventionReasonText = document.getElementById("intervention-reason-text");
const interventionCompleteActions = document.getElementById("intervention-complete-actions");
const interventionWaitButton = document.getElementById("intervention-wait");
const interventionReasonButton = document.getElementById("intervention-reason");
const interventionJournalButton = document.getElementById("intervention-journal");
const interventionNextReasonButton = document.getElementById("intervention-next-reason");
const interventionReasonBackButton = document.getElementById("intervention-reason-back");
const interventionReasonJournalButton = document.getElementById("intervention-reason-journal");
const interventionBackButton = document.getElementById("intervention-back");
const interventionAnotherReasonButton = document.getElementById("intervention-another-reason");
const interventionCompleteJournalButton = document.getElementById("intervention-complete-journal");
const journalDraft = document.getElementById("journal-draft");
const journalSaveButton = document.getElementById("journal-save");
const journalBackButton = document.getElementById("journal-back");
const streakMonth = document.getElementById("streak-month");
const streakCalendar = document.getElementById("streak-calendar");
const streakSummary = document.getElementById("streak-summary");
const streakStartButton = document.getElementById("streak-start");
const streakResetButton = document.getElementById("streak-reset");

function isOnboardingScreen(screen) {
  return ONBOARDING_SCREENS.includes(screen);
}

function getOnboardingProgress(screen) {
  const stepIndex = ONBOARDING_SCREENS.indexOf(screen);

  if (stepIndex === -1) {
    return 0;
  }

  return ((stepIndex + 1) / ONBOARDING_SCREENS.length) * 100;
}

function getPreviousScreen(screen) {
  switch (screen) {
    case "onboarding_last_contact":
      return "welcome";
    case "onboarding_hardest_part":
      return "onboarding_last_contact";
    case "onboarding_goal":
      return "onboarding_hardest_part";
    case "insight":
      return "onboarding_goal";
    case "plan_result":
      return "insight";
    case "home":
      return "plan_result";
    default:
      return null;
  }
}

function buildPlanSummary() {
  return buildPlanContent().summary;
}

function buildPlanContent() {
  const { lastContact, hardestPart, mainGoal } = state.onboarding;

  let title = "A steadier no-contact plan starts here.";
  let summary =
    "We’ll shape support around your answers and guide you into the main app.";
  let points = [
    "Interrupting the urge before it turns into contact.",
    "Creating more space between feeling and action.",
    "Giving you a steadier way to get through the hard moments.",
  ];

  if (mainGoal === "move_forward") {
    title = "It's time to stop reopening the wound.";
    summary =
      "Your plan will stay firm when the urge hits, so you can stop circling the same pain and start moving forward.";
  } else if (mainGoal === "regain_stability") {
    title = "Let's help you feel steadier again.";
    summary =
      "Your plan will focus on calming the hardest moments and helping you feel more emotionally grounded.";
  } else if (mainGoal === "stop_relapsing") {
    title = "Let's make going back harder.";
    summary =
      "Your plan will focus on interrupting the moments that usually pull you back into contact.";
  }

  if (hardestPart === "overthinking") {
    points = [
      "Break overthinking loops before they turn into action.",
      "Use short interventions to interrupt spirals and come back to the present.",
      "Build a steadier pause between the thought and the text.",
    ];
  } else if (hardestPart === "checking_social") {
    points = [
      "Reduce the habit of checking for updates that keep reopening the attachment.",
      "Interrupt the urge to look before it turns into a longer spiral.",
      "Replace checking with a calmer action that protects your headspace.",
    ];
  } else if (hardestPart === "missing_them") {
    points = [
      "Catch the urge to text before it becomes contact.",
      "Use journaling and pause tools instead of reaching for them.",
      "Make the hardest moments easier to survive without breaking no contact.",
    ];
  } else if (hardestPart === "feeling_lonely") {
    points = [
      "Support the moments when loneliness makes contact feel tempting.",
      "Create a pause between the feeling and the impulse to reach out.",
      "Use steadier tools that comfort you without pulling you backward.",
    ];
  }

  if (lastContact === "today") {
    summary += " Because contact was very recent, the focus will be on immediate urge interruption.";
  } else if (lastContact === "this_week") {
    summary += " Because this is still fresh, the focus will be on consistency through the next few difficult moments.";
  } else if (lastContact === "over_a_week") {
    summary += " Because you've already created some space, the focus will be on protecting the progress you've made.";
  }

  return { title, summary, points };
}

function loadJournalDraft() {
  try {
    return localStorage.getItem(JOURNAL_STORAGE_KEY) || "";
  } catch {
    return "";
  }
}

function getLocalDateString(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function parseLocalDateString(dateString) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
    return null;
  }

  const [yearString, monthString, dayString] = dateString.split("-");
  const year = Number(yearString);
  const month = Number(monthString);
  const day = Number(dayString);
  const parsedDate = new Date(year, month - 1, day);

  if (
    parsedDate.getFullYear() !== year ||
    parsedDate.getMonth() !== month - 1 ||
    parsedDate.getDate() !== day
  ) {
    return null;
  }

  return parsedDate;
}

function loadStreakStartDate() {
  try {
    const storedValue = localStorage.getItem(STREAK_STORAGE_KEY);

    if (!storedValue) {
      return null;
    }

    if (!parseLocalDateString(storedValue)) {
      localStorage.removeItem(STREAK_STORAGE_KEY);
      return null;
    }

    return storedValue;
  } catch {
    return null;
  }
}

function calculateStreakDays(dateString) {
  const startDate = parseLocalDateString(dateString);
  const today = parseLocalDateString(getLocalDateString());

  if (!startDate || !today) {
    return null;
  }

  const millisecondsPerDay = 24 * 60 * 60 * 1000;
  const dayDifference = Math.floor((today.getTime() - startDate.getTime()) / millisecondsPerDay);

  if (dayDifference < 0) {
    return null;
  }

  return dayDifference + 1;
}

function formatMonthLabel(date) {
  return date.toLocaleDateString(undefined, {
    month: "long",
    year: "numeric",
  });
}

function isSameLocalDate(leftDate, rightDate) {
  return (
    leftDate.getFullYear() === rightDate.getFullYear() &&
    leftDate.getMonth() === rightDate.getMonth() &&
    leftDate.getDate() === rightDate.getDate()
  );
}

function renderStreak() {
  const today = parseLocalDateString(getLocalDateString());

  if (!today) {
    return;
  }

  const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
  const monthEnd = new Date(today.getFullYear(), today.getMonth() + 1, 0);
  const streakStartDate = state.streakStartDate
    ? parseLocalDateString(state.streakStartDate)
    : null;

  streakMonth.textContent = formatMonthLabel(monthStart);
  streakCalendar.replaceChildren();

  for (let index = 0; index < monthStart.getDay(); index += 1) {
    const emptyCell = document.createElement("span");
    emptyCell.className = "streak-day streak-day-empty";
    emptyCell.setAttribute("aria-hidden", "true");
    streakCalendar.append(emptyCell);
  }

  for (let day = 1; day <= monthEnd.getDate(); day += 1) {
    const cellDate = new Date(today.getFullYear(), today.getMonth(), day);
    const cell = document.createElement("span");
    cell.className = "streak-day";
    cell.textContent = String(day);

    if (cellDate.getTime() > today.getTime()) {
      cell.classList.add("streak-day-future");
    } else if (streakStartDate && cellDate.getTime() >= streakStartDate.getTime()) {
      cell.classList.add("streak-day-completed");
    }

    if (isSameLocalDate(cellDate, today)) {
      cell.classList.add("streak-day-today");
    }

    streakCalendar.append(cell);
  }

  const streakDays = state.streakStartDate
    ? calculateStreakDays(state.streakStartDate)
    : null;

  if (streakDays) {
    streakSummary.textContent = `Day ${streakDays} of no contact`;
    streakStartButton.classList.add("is-hidden");
    streakResetButton.classList.remove("is-hidden");
  } else {
    streakSummary.textContent = "No streak yet";
    streakStartButton.classList.remove("is-hidden");
    streakResetButton.classList.add("is-hidden");
  }
}

function startStreak() {
  const startDate = getLocalDateString();
  state.streakStartDate = startDate;

  try {
    localStorage.setItem(STREAK_STORAGE_KEY, startDate);
  } catch {
    return;
  }

  render();
}

function resetStreak() {
  state.streakStartDate = null;

  try {
    localStorage.removeItem(STREAK_STORAGE_KEY);
  } catch {
    return;
  }

  render();
}

function saveJournalDraft() {
  state.journalDraft = journalDraft.value;

  try {
    localStorage.setItem(JOURNAL_STORAGE_KEY, state.journalDraft);
  } catch {
    return;
  }
}

function resetInterventionState() {
  if (interventionTimerId !== null) {
    clearInterval(interventionTimerId);
    interventionTimerId = null;
  }

  state.intervention.isCountingDown = false;
  state.intervention.isComplete = false;
  state.intervention.isShowingReason = false;
  state.intervention.reasonIndex = 0;
  state.intervention.remainingSeconds = 60;
}

function goTo(screen) {
  if (screen === "journal") {
    state.returnScreen = state.screen;
  }

  if (screen !== "intervention" && screen !== "journal" && state.screen === "intervention") {
    resetInterventionState();
  }

  state.screen = screen;
  render();
}

function renderIntervention() {
  const { isCountingDown, isComplete, isShowingReason, reasonIndex, remainingSeconds } =
    state.intervention;

  if (isComplete) {
    interventionTitle.textContent = "You made it through.";
    interventionIntro.textContent = "You didn't text them.\nThat matters.";
    interventionCopy.textContent = "The urge passed. You're still in control.";
    countdownValue.classList.add("is-hidden");
    interventionActions.classList.add("is-hidden");
    interventionReasonPanel.classList.add("is-hidden");
    interventionCompleteActions.classList.remove("is-hidden");
    return;
  }

  if (isShowingReason) {
    interventionTitle.textContent = "Don't text them. Just wait.";
    interventionIntro.textContent = "";
    interventionCopy.textContent = "";
    interventionReasonText.textContent = INTERVENTION_REASONS[reasonIndex];
    countdownValue.classList.add("is-hidden");
    interventionActions.classList.add("is-hidden");
    interventionReasonPanel.classList.remove("is-hidden");
    interventionCompleteActions.classList.add("is-hidden");
    return;
  }

  if (isCountingDown) {
    const elapsedSeconds = 60 - remainingSeconds;
    const phaseSeconds = elapsedSeconds % 12;
    const affirmationIndex =
      Math.floor(elapsedSeconds / 12) % BREATHING_AFFIRMATIONS.length;

    let breathingCue = "Breathe out";

    if (phaseSeconds < 4) {
      breathingCue = "Breathe in";
    } else if (phaseSeconds < 6) {
      breathingCue = "Hold";
    }

    interventionTitle.textContent = breathingCue;
    interventionIntro.textContent = BREATHING_AFFIRMATIONS[affirmationIndex];
    interventionCopy.textContent = "";
    countdownValue.textContent = String(remainingSeconds);
    countdownValue.classList.remove("is-hidden");
    interventionActions.classList.remove("is-hidden");
    interventionReasonPanel.classList.add("is-hidden");
    interventionCompleteActions.classList.add("is-hidden");
    interventionWaitButton.disabled = true;
    interventionReasonButton.disabled = true;
    interventionJournalButton.disabled = true;
    return;
  }

  interventionTitle.textContent = "Don't text them. Just wait.";
  interventionIntro.textContent = "You're about to text them, aren't you?";
  interventionCopy.textContent =
    "I know it feels urgent.\nIt usually isn't.";
  countdownValue.textContent = String(remainingSeconds);
  countdownValue.classList.toggle("is-hidden", !isCountingDown);
  interventionActions.classList.remove("is-hidden");
  interventionReasonPanel.classList.add("is-hidden");
  interventionCompleteActions.classList.add("is-hidden");
  interventionWaitButton.disabled = false;
  interventionReasonButton.disabled = isCountingDown;
  interventionJournalButton.disabled = isCountingDown;
}

function render() {
  Object.entries(screenElements).forEach(([screenName, element]) => {
    const isActive = screenName === state.screen;
    element.classList.toggle("is-hidden", !isActive);
    element.setAttribute("aria-hidden", String(!isActive));
  });

  const showProgress = isOnboardingScreen(state.screen);
  progressShell.classList.toggle("is-hidden", !showProgress);
  progressShell.setAttribute("aria-hidden", String(!showProgress));
  progressFill.style.width = `${getOnboardingProgress(state.screen)}%`;

  const previousScreen = getPreviousScreen(state.screen);
  navBackButton.classList.toggle("is-hidden", previousScreen === null);

  answerButtons.forEach((button) => {
    const { answerKey, answerValue } = button.dataset;
    const isSelected = state.onboarding[answerKey] === answerValue;
    button.classList.toggle("is-selected", isSelected);
  });

  const planContent = buildPlanContent();
  planTitle.textContent = planContent.title;
  planSummary.textContent = planContent.summary;
  planPoints.replaceChildren(
    ...planContent.points.map((point) => {
      const item = document.createElement("li");
      item.textContent = point;
      return item;
    }),
  );
  journalDraft.value = state.journalDraft;

  if (state.screen === "intervention") {
    renderIntervention();
  }

  if (state.screen === "home") {
    renderStreak();
  }
}

navBackButton.addEventListener("click", () => {
  const previousScreen = getPreviousScreen(state.screen);

  if (previousScreen) {
    goTo(previousScreen);
  }
});

nextButtons.forEach((button) => {
  button.addEventListener("click", () => {
    goTo(button.dataset.nextScreen);
  });
});

answerButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const { answerKey, answerValue, nextScreen } = button.dataset;
    state.onboarding[answerKey] = answerValue;
    goTo(nextScreen);
  });
});

interventionWaitButton.addEventListener("click", () => {
  if (state.intervention.isCountingDown) {
    return;
  }

  state.intervention.isCountingDown = true;
  state.intervention.remainingSeconds = 60;
  render();

  interventionTimerId = window.setInterval(() => {
    state.intervention.remainingSeconds -= 1;

    if (state.intervention.remainingSeconds <= 0) {
      clearInterval(interventionTimerId);
      interventionTimerId = null;
      state.intervention.isCountingDown = false;
      state.intervention.isComplete = true;
      state.intervention.remainingSeconds = 0;
      render();
      return;
    }

    render();
  }, 1000);
});

interventionBackButton.addEventListener("click", () => {
  goTo("home");
});

interventionReasonButton.addEventListener("click", () => {
  state.intervention.isShowingReason = true;
  render();
});
interventionJournalButton.addEventListener("click", () => {
  goTo("journal");
});
interventionNextReasonButton.addEventListener("click", () => {
  state.intervention.reasonIndex =
    (state.intervention.reasonIndex + 1) % INTERVENTION_REASONS.length;
  render();
});
interventionReasonBackButton.addEventListener("click", () => {
  state.intervention.isShowingReason = false;
  render();
});
interventionReasonJournalButton.addEventListener("click", () => {
  goTo("journal");
});
interventionAnotherReasonButton.addEventListener("click", () => {});
interventionCompleteJournalButton.addEventListener("click", () => {
  goTo("journal");
});

journalDraft.addEventListener("input", () => {
  state.journalDraft = journalDraft.value;
});

journalSaveButton.addEventListener("click", () => {
  saveJournalDraft();
});

journalBackButton.addEventListener("click", () => {
  goTo(state.returnScreen || "home");
});

streakStartButton.addEventListener("click", () => {
  startStreak();
});

streakResetButton.addEventListener("click", () => {
  resetStreak();
});

state.journalDraft = loadJournalDraft();
state.streakStartDate = loadStreakStartDate();
render();
