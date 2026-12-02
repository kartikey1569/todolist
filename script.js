const STORAGE_KEY = "daylight-todos";
const form = document.querySelector("#todo-form");
const input = document.querySelector("#todo-input");
const list = document.querySelector("#todo-list");
const emptyState = document.querySelector("#empty-state");
const remainingCount = document.querySelector("#remaining-count");
const remainingLabel = document.querySelector("#remaining-label");
const allCount = document.querySelector("#all-count");
const completedSummary = document.querySelector("#completed-summary");
const filterButtons = document.querySelectorAll(".filter-tab");
const clearCompletedButton = document.querySelector("#clear-completed");

let todos = loadTodos();
let activeFilter = "all";

function loadTodos() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) return [];

  try {
    const parsed = JSON.parse(saved);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((todo) =>
      todo &&
      typeof todo.id === "string" &&
      typeof todo.text === "string" &&
      typeof todo.completed === "boolean" &&
      typeof todo.createdAt === "string"
    );
  } catch (error) {
    console.error("Could not read saved tasks.", error);
    return [];
  }
}

function saveTodos() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}

function renderTodos() {
  const visibleTodos = todos.filter((todo) => {
    if (activeFilter === "active") return !todo.completed;
    if (activeFilter === "completed") return todo.completed;
    return true;
  });
  const remaining = todos.filter((todo) => !todo.completed).length;
  const completed = todos.length - remaining;

  list.replaceChildren();
  visibleTodos.forEach((todo) => {
    const item = document.createElement("li");
    item.className = `todo-item${todo.completed ? " is-complete" : ""}`;

    const check = document.createElement("button");
    check.className = "task-check";
    check.type = "button";
    check.setAttribute("role", "checkbox");
    check.setAttribute("aria-checked", String(todo.completed));
    check.setAttribute("aria-label", `${todo.completed ? "Mark as not done" : "Mark as done"}: ${todo.text}`);
    check.addEventListener("click", () => toggleTodo(todo.id));

    const text = document.createElement("span");
    text.className = "task-text";
    text.textContent = todo.text;

    const date = document.createElement("time");
    date.className = "task-date";
    date.dateTime = todo.createdAt;
    date.textContent = new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric" }).format(new Date(todo.createdAt));

    const remove = document.createElement("button");
    remove.className = "delete-button";
    remove.type = "button";
    remove.textContent = "×";
    remove.setAttribute("aria-label", `Delete task: ${todo.text}`);
    remove.addEventListener("click", () => deleteTodo(todo.id));

    item.append(check, text, date, remove);
    list.append(item);
  });

  remainingCount.textContent = String(remaining);
  remainingLabel.textContent = remaining === 1 ? "thing to do" : "things to do";
  allCount.textContent = String(todos.length);
  completedSummary.textContent = completed
    ? `${completed} ${completed === 1 ? "task" : "tasks"} completed. Nice work!`
    : "You’ve got this.";
  emptyState.hidden = visibleTodos.length > 0;
  clearCompletedButton.hidden = completed === 0;
}

function addTodo(text) {
  todos.unshift({
    id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    text,
    completed: false,
    createdAt: new Date().toISOString()
  });
  saveTodos();
  renderTodos();
}

function toggleTodo(id) {
  todos = todos.map((todo) => todo.id === id ? { ...todo, completed: !todo.completed } : todo);
  saveTodos();
  renderTodos();
}

function deleteTodo(id) {
  todos = todos.filter((todo) => todo.id !== id);
  saveTodos();
  renderTodos();
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = input.value.trim();
  if (!text) {
    input.focus();
    return;
  }
  addTodo(text);
  input.value = "";
  input.focus();
});

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    activeFilter = button.dataset.filter;
    filterButtons.forEach((tab) => {
      const selected = tab === button;
      tab.classList.toggle("is-active", selected);
      tab.setAttribute("aria-pressed", String(selected));
    });
    renderTodos();
  });
});

clearCompletedButton.addEventListener("click", () => {
  todos = todos.filter((todo) => !todo.completed);
  saveTodos();
  renderTodos();
});

renderTodos();
