/* HabitFlow - client-side application logic */
"use strict";

const STORAGE_KEY = "habitFlowData_v1";

function localDateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function readHabits() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch (error) {
    console.error("Could not read saved habits:", error);
    return [];
  }
}

function saveHabits(habits) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(habits));
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
  })[character]);
}

function isCompletedToday(habit) {
  return Array.isArray(habit.completedDates) && habit.completedDates.includes(localDateKey());
}

function completionStats(habits, dateKey = localDateKey()) {
  const total = habits.length;
  const completed = habits.filter(habit => Array.isArray(habit.completedDates) && habit.completedDates.includes(dateKey)).length;
  return { total, completed, rate: total ? Math.round((completed / total) * 100) : 0 };
}

function formatToday() {
  return new Intl.DateTimeFormat("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(new Date());
}

function setTodayLabel() {
  const label = document.getElementById("today-label");
  if (label) label.textContent = formatToday().toUpperCase();
}

function habitMarkup(habit, showDelete = false) {
  const completed = isCompletedToday(habit);
  const description = habit.description ? ` · ${escapeHTML(habit.description)}` : "";
  return `
    <div class="habit-item ${completed ? "is-complete" : ""}">
      <span class="habit-emoji" aria-hidden="true">${escapeHTML(habit.icon || "✦")}</span>
      <div class="habit-main">
        <span class="habit-title">${escapeHTML(habit.name)}</span>
        <span class="habit-meta">${escapeHTML(habit.category || "Other")}${description}</span>
      </div>
      <div class="habit-actions">
        <button class="habit-check ${completed ? "checked" : ""}" type="button"
          data-action="toggle" data-id="${escapeHTML(habit.id)}"
          aria-label="${completed ? "Mark incomplete" : "Mark complete"}: ${escapeHTML(habit.name)}"
          aria-pressed="${completed}">${completed ? "✓" : ""}</button>
        ${showDelete ? `<button class="delete-button" type="button" data-action="delete" data-id="${escapeHTML(habit.id)}" aria-label="Delete ${escapeHTML(habit.name)}" title="Delete habit">×</button>` : ""}
      </div>
    </div>`;
}

function renderDashboard() {
  const habits = readHabits();
  const stats = completionStats(habits);
  const total = document.getElementById("total-habits");
  if (!total) return;
  document.getElementById("total-habits").textContent = stats.total;
  document.getElementById("completed-habits").textContent = stats.completed;
  document.getElementById("completion-rate").textContent = `${stats.rate}%`;
  document.getElementById("ring-percent").textContent = `${stats.rate}%`;
  document.getElementById("daily-ring").style.setProperty("--progress", `${stats.rate * 3.6}deg`);
  document.getElementById("focus-message").textContent =
    stats.total === 0 ? "Add a habit to begin your routine." :
    stats.rate === 100 ? "Amazing! You completed every habit today." :
    `${stats.total - stats.completed} habit${stats.total - stats.completed === 1 ? "" : "s"} left for today. Keep going!`;

  const list = document.getElementById("dashboard-habit-list");
  const empty = document.getElementById("dashboard-empty");
  list.innerHTML = habits.slice(0, 5).map(habit => habitMarkup(habit)).join("");
  list.classList.toggle("hidden", habits.length === 0);
  empty.classList.toggle("hidden", habits.length !== 0);
}

function renderHabits() {
  const habits = readHabits();
  const list = document.getElementById("all-habits-list");
  if (!list) return;
  list.innerHTML = habits.map(habit => habitMarkup(habit, true)).join("");
  document.getElementById("habits-empty").classList.toggle("hidden", habits.length !== 0);
  document.getElementById("habit-count-pill").textContent = `${habits.length} habit${habits.length === 1 ? "" : "s"}`;
  list.classList.toggle("hidden", habits.length === 0);
}

function toggleHabit(id) {
  const habits = readHabits();
  const habit = habits.find(item => item.id === id);
  if (!habit) return;
  if (!Array.isArray(habit.completedDates)) habit.completedDates = [];
  const today = localDateKey();
  habit.completedDates = habit.completedDates.includes(today)
    ? habit.completedDates.filter(date => date !== today)
    : [...habit.completedDates, today];
  saveHabits(habits);
  renderCurrentPage();
}

function deleteHabit(id) {
  const habits = readHabits();
  const habit = habits.find(item => item.id === id);
  if (!habit) return;
  if (!window.confirm(`Delete "${habit.name}" from your habits?`)) return;
  saveHabits(habits.filter(item => item.id !== id));
  renderCurrentPage();
}

function renderProgress() {
  const habits = readHabits();
  const chart = document.getElementById("week-chart");
  if (!chart) return;
  const days = [];
  for (let offset = 6; offset >= 0; offset--) {
    const date = new Date();
    date.setDate(date.getDate() - offset);
    const key = localDateKey(date);
    const count = habits.filter(habit => Array.isArray(habit.completedDates) && habit.completedDates.includes(key)).length;
    days.push({ key, label: new Intl.DateTimeFormat("en", { weekday: "short" }).format(date), count, isToday: offset === 0 });
  }
  const max = Math.max(1, habits.length);
  chart.innerHTML = days.map(day => {
    const height = day.count ? Math.max(5, (day.count / max) * 100) : 2;
    return `<div class="chart-day ${day.isToday ? "today" : ""}">
      <span class="chart-value">${day.count}</span>
      <div class="chart-track"><div class="chart-bar" style="height:${height}%"></div></div>
      <span class="chart-label">${day.label}</span>
    </div>`;
  }).join("");
  const totalCompletions = days.reduce((sum, day) => sum + day.count, 0);
  const possible = habits.length * 7;
  const rate = possible ? Math.round((totalCompletions / possible) * 100) : 0;
  document.getElementById("week-completions").textContent = totalCompletions;
  document.getElementById("week-rate").textContent = `${rate}%`;
  document.getElementById("chart-total").textContent = `${totalCompletions} completion${totalCompletions === 1 ? "" : "s"} this week`;
  const best = days.reduce((current, day) => day.count > current.count ? day : current, { count: 0, label: "—" });
  document.getElementById("best-day").textContent = best.count ? best.label : "—";
  document.getElementById("progress-message").textContent =
    totalCompletions === 0 ? "Your progress is waiting to be made." :
    rate >= 70 ? "You're building a strong routine!" : "Every small step is progress.";
  document.getElementById("progress-submessage").textContent =
    totalCompletions === 0 ? "Complete a habit today to add your first step to this week's activity." :
    `You recorded ${totalCompletions} habit completion${totalCompletions === 1 ? "" : "s"} in the last seven days. Keep your rhythm going.`;
}

function handleHabitForm() {
  const form = document.getElementById("habit-form");
  if (!form) return;
  const nameInput = document.getElementById("habit-name");
  const error = document.getElementById("name-error");
  const status = document.getElementById("form-status");
  form.addEventListener("submit", event => {
    event.preventDefault();
    const name = nameInput.value.trim();
    error.textContent = "";
    status.textContent = "";
    if (!name) {
      error.textContent = "Please enter a habit name.";
      nameInput.focus();
      return;
    }
    if (name.length < 3) {
      error.textContent = "Habit name must contain at least 3 characters.";
      nameInput.focus();
      return;
    }
    const habits = readHabits();
    if (habits.some(habit => habit.name.toLowerCase() === name.toLowerCase())) {
      error.textContent = "This habit already exists. Try a different name.";
      nameInput.focus();
      return;
    }
    const habit = {
      id: (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : `habit-${Date.now()}`,
      name,
      category: document.getElementById("habit-category").value,
      icon: document.getElementById("habit-icon").value,
      description: document.getElementById("habit-description").value.trim(),
      createdAt: localDateKey(),
      completedDates: []
    };
    habits.push(habit);
    saveHabits(habits);
    status.textContent = "Habit created! Opening your habit list…";
    form.reset();
    window.location.href = "habits.html";
  });
  nameInput.addEventListener("input", () => { error.textContent = ""; });
}

async function loadXMLInfo() {
  const target = document.getElementById("xml-info");
  if (!target) return;
  try {
    const response = await fetch("xml/habits.xml");
    if (!response.ok) throw new Error("XML file could not be loaded.");
    const xmlText = await response.text();
    const xml = new DOMParser().parseFromString(xmlText, "application/xml");
    if (xml.querySelector("parsererror")) throw new Error("The XML file is not well-formed.");
    const project = xml.querySelector("project");
    const name = project.querySelector("name")?.textContent || "HabitFlow";
    const purpose = project.querySelector("purpose")?.textContent || "";
    const features = [...project.querySelectorAll("features feature")].map(item => item.textContent);
    target.innerHTML = `<strong>${escapeHTML(name)}</strong><br>${escapeHTML(purpose)}<br><br><strong>Included features:</strong> ${features.map(escapeHTML).join(" · ")}`;
  } catch (error) {
    target.textContent = "XML information is included in xml/habits.xml. Run the project with a local web server (not by opening the HTML file directly) to load it here.";
  }
}

function renderCurrentPage() {
  const page = document.body.dataset.page;
  if (page === "dashboard") renderDashboard();
  if (page === "habits") renderHabits();
  if (page === "progress") renderProgress();
}

document.addEventListener("click", event => {
  const button = event.target.closest("[data-action]");
  if (!button) return;
  const { action, id } = button.dataset;
  if (action === "toggle") toggleHabit(id);
  if (action === "delete") deleteHabit(id);
});

document.addEventListener("DOMContentLoaded", () => {
  setTodayLabel();
  renderCurrentPage();
  handleHabitForm();
  loadXMLInfo();
});
