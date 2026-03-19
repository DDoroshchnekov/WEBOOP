const modes = {
  work: 25 * 60,
  shortBreak: 5 * 60,
  longBreak: 15 * 60
};

let currentMode = "work";
let timeLeft = modes[currentMode];
let timerInterval = null;
let pomodoroCount = 0;
let tasks = [];
let activeTaskId = null;

const timerDisplay = document.getElementById("timerDisplay");
const startBtn = document.getElementById("startBtn");
const pauseBtn = document.getElementById("pauseBtn");
const resetBtn = document.getElementById("resetBtn");
const addTaskBtn = document.getElementById("addTaskBtn");
const taskInput = document.getElementById("taskInput");
const taskList = document.getElementById("taskList");
const activeTaskName = document.getElementById("activeTaskName");
const pomodoroCountEl = document.getElementById("pomodoroCount");
const totalTasksEl = document.getElementById("totalTasks");
const completedTasksEl = document.getElementById("completedTasks");
const todayPomodorosEl = document.getElementById("todayPomodoros");
const themeToggle = document.getElementById("themeToggle");
const modeButtons = document.querySelectorAll(".mode-btn");

function formatTime(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function updateTimerDisplay() {
  timerDisplay.textContent = formatTime(timeLeft);
}

function saveData() {
  localStorage.setItem("pomodoro_tasks", JSON.stringify(tasks));
  localStorage.setItem("pomodoro_activeTaskId", activeTaskId);
  localStorage.setItem("pomodoro_count", pomodoroCount);
  localStorage.setItem("pomodoro_theme", document.body.classList.contains("dark") ? "dark" : "light");
}

function loadData() {
  const savedTasks = localStorage.getItem("pomodoro_tasks");
  const savedActiveTaskId = localStorage.getItem("pomodoro_activeTaskId");
  const savedPomodoroCount = localStorage.getItem("pomodoro_count");
  const savedTheme = localStorage.getItem("pomodoro_theme");

  if (savedTasks) tasks = JSON.parse(savedTasks);
  if (savedActiveTaskId) activeTaskId = Number(savedActiveTaskId);
  if (savedPomodoroCount) pomodoroCount = Number(savedPomodoroCount);
  if (savedTheme === "dark") document.body.classList.add("dark");
}

function renderTasks() {
  taskList.innerHTML = "";

  tasks.forEach(task => {
    const li = document.createElement("li");
    li.className = "task-item";

    const left = document.createElement("div");
    left.className = "task-left";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = task.completed;
    checkbox.addEventListener("change", () => toggleTask(task.id));

    const text = document.createElement("span");
    text.textContent = task.text;
    text.className = "task-text";

    if (task.completed) {
      text.classList.add("completed");
    }

    if (task.id === activeTaskId) {
      text.textContent += " (активна)";
    }

    left.appendChild(checkbox);
    left.appendChild(text);

    const actions = document.createElement("div");
    actions.className = "task-actions";

    const selectBtn = document.createElement("button");
    selectBtn.className = "select-btn";
    selectBtn.textContent = "Обрати";
    selectBtn.addEventListener("click", () => setActiveTask(task.id));

    const deleteBtn = document.createElement("button");
    deleteBtn.className = "delete-btn";
    deleteBtn.textContent = "Видалити";
    deleteBtn.addEventListener("click", () => deleteTask(task.id));

    actions.appendChild(selectBtn);
    actions.appendChild(deleteBtn);

    li.appendChild(left);
    li.appendChild(actions);

    taskList.appendChild(li);
  });

  updateStats();
  updateActiveTaskName();
  saveData();
}

function updateStats() {
  totalTasksEl.textContent = tasks.length;
  completedTasksEl.textContent = tasks.filter(task => task.completed).length;
  pomodoroCountEl.textContent = pomodoroCount;
  todayPomodorosEl.textContent = pomodoroCount;
}

function updateActiveTaskName() {
  const activeTask = tasks.find(task => task.id === activeTaskId);
  activeTaskName.textContent = activeTask ? activeTask.text : "Немає";
}

function addTask() {
  const text = taskInput.value.trim();
  if (!text) return;

  const newTask = {
    id: Date.now(),
    text,
    completed: false
  };

  tasks.push(newTask);
  taskInput.value = "";
  renderTasks();
}

function toggleTask(id) {
  tasks = tasks.map(task =>
    task.id === id ? { ...task, completed: !task.completed } : task
  );
  renderTasks();
}

function deleteTask(id) {
  tasks = tasks.filter(task => task.id !== id);
  if (activeTaskId === id) activeTaskId = null;
  renderTasks();
}

function setActiveTask(id) {
  activeTaskId = id;
  renderTasks();
}

function startTimer() {
  if (timerInterval) return;

  timerInterval = setInterval(() => {
    if (timeLeft > 0) {
      timeLeft--;
      updateTimerDisplay();
    } else {
      clearInterval(timerInterval);
      timerInterval = null;

      if (currentMode === "work") {
        pomodoroCount++;
        updateStats();
        saveData();
        alert("Pomodoro завершено!");
      } else {
        alert("Перерва завершена!");
      }
    }
  }, 1000);
}

function pauseTimer() {
  clearInterval(timerInterval);
  timerInterval = null;
}

function resetTimer() {
  pauseTimer();
  timeLeft = modes[currentMode];
  updateTimerDisplay();
}

function switchMode(mode) {
  currentMode = mode;
  pauseTimer();
  timeLeft = modes[mode];
  updateTimerDisplay();

  modeButtons.forEach(btn => {
    btn.classList.toggle("active", btn.dataset.mode === mode);
  });
}

themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("dark");
  saveData();
});

startBtn.addEventListener("click", startTimer);
pauseBtn.addEventListener("click", pauseTimer);
resetBtn.addEventListener("click", resetTimer);
addTaskBtn.addEventListener("click", addTask);

taskInput.addEventListener("keypress", e => {
  if (e.key === "Enter") addTask();
});

modeButtons.forEach(btn => {
  btn.addEventListener("click", () => switchMode(btn.dataset.mode));
});

loadData();
updateTimerDisplay();
renderTasks();
switchMode(currentMode);