const taskList = document.getElementById("taskList");
const addBtn = document.getElementById("addBtn");
const modal = document.getElementById("taskModal");
const newTaskInput = document.getElementById("newTaskInput");
const cancelBtn = document.getElementById("cancelBtn");
const applyBtn = document.getElementById("applyBtn");
const searchInput = document.getElementById("search");
const filterSelect = document.getElementById("filter");
const themeToggle = document.getElementById("themeToggle");
const emptyState = document.getElementById("emptyState");
const emptyImg = document.getElementById("emptyImg");

let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

function saveTasks() {
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

function renderTasks() {
  const searchText = searchInput.value.toLowerCase();
  const filter = filterSelect.value;
  taskList.innerHTML = "";

  const filtered = tasks.filter(task => {
    const matchesSearch = task.text.toLowerCase().includes(searchText);
    const matchesFilter =
      filter === "all" ||
      (filter === "completed" && task.completed) ||
      (filter === "pending" && !task.completed);
    return matchesSearch && matchesFilter;
  });

  emptyState.style.display = filtered.length ? "none" : "block";

  filtered.forEach((task, index) => {
    const li = document.createElement("li");
    li.className = "task" + (task.completed ? " completed" : "");
    li.innerHTML = `
      <div class="task-left">
        <input type="checkbox" ${task.completed ? "checked" : ""} data-index="${index}">
        <span class="task-text">${task.text}</span>
      </div>
      <div class="task-actions">
        <button class="edit-btn" data-edit="${index}">✏️</button>
        <div class="delete" data-del="${index}">✖</div>
      </div>
    `;
    taskList.appendChild(li);
  });
}
function throttle(fn, delay) {
  let last = 0;
  return (...args) => {
    const now = Date.now();
    if (now - last < delay) return;
    last = now;
    fn(...args);
  };
}

searchInput.addEventListener("input", throttle(renderTasks, 300));
filterSelect.addEventListener("change", renderTasks);
addBtn.onclick = () => {
  modal.classList.remove("hidden");
  newTaskInput.focus();
};

cancelBtn.onclick = () => modal.classList.add("hidden");

applyBtn.onclick = () => {
  const text = newTaskInput.value.trim();
  if (!text) return;

  tasks.push({ id: Date.now(), text, completed: false });
  saveTasks();
  renderTasks();

  newTaskInput.value = "";
  modal.classList.add("hidden");
};

document.addEventListener("keydown", e => {
  if (e.key === "Enter" && !modal.classList.contains("hidden")) {
    applyBtn.onclick();
  }
});

taskList.addEventListener("change", e => {
  if (e.target.type === "checkbox") {
    tasks[e.target.dataset.index].completed = e.target.checked;
    saveTasks();
    renderTasks();
  }
});

taskList.addEventListener("click", e => {
 
  if (e.target.dataset.del) {
    tasks.splice(e.target.dataset.del, 1);
    saveTasks();
    renderTasks();
  }

  if (e.target.dataset.edit) {
    const index = e.target.dataset.edit;
    const li = e.target.closest("li");
    const task = tasks[index];

    li.innerHTML = `
      <input type="text" class="edit-input" value="${task.text}" />
      <div class="task-actions">
        <button class="save-edit" data-save="${index}">💾</button>
        <button class="cancel-edit">❌</button>
      </div>
    `;
  }
  if (e.target.dataset.save) {
    const index = e.target.dataset.save;
    const li = e.target.closest("li");
    const newText = li.querySelector(".edit-input").value.trim();

    if (!newText) return;

    tasks[index].text = newText;
    saveTasks();
    renderTasks();
  }
  if (e.target.classList.contains("cancel-edit")) {
    renderTasks();
  }
});

themeToggle.onclick = () => {
  document.body.classList.toggle("light");
  const light = document.body.classList.contains("light");
  themeToggle.textContent = light ? "🌙" : "☀️";
  emptyImg.src = light ? "light1.png" : "dark1.png";
};
renderTasks();
