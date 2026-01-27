const taskInput = document.getElementById("taskInput");
const timeInput = document.getElementById("timeInput");
const priorityInput = document.getElementById("priorityInput");
const addBtn = document.getElementById("addBtn");
const list = document.getElementById("taskList");
const filterBtns = document.querySelectorAll(".filters button");

let filter = "all";
let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

if ("Notification" in window) {
  Notification.requestPermission();
}

function save() {
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

function scheduleReminder(task) {
  if (!task.reminder) return;

  const delay = new Date(task.reminder) - new Date();
  if (delay <= 0) return;

  setTimeout(() => {
    if (Notification.permission === "granted") {
      new Notification("⏰ Reminder", {
        body: task.text
      });
    } else {
      alert("Reminder: " + task.text);
    }
  }, delay);
}

function render() {
  list.innerHTML = "";

  tasks
    .filter(t =>
      filter === "all" ||
      (filter === "active" && !t.done) ||
      (filter === "done" && t.done)
    )
    .forEach((task, i) => {
      const li = document.createElement("li");
      if (task.done) li.classList.add("done");

      const info = document.createElement("div");
      info.innerHTML = `
        <strong>${task.text}</strong><br>
        <small>${task.reminder ? new Date(task.reminder).toLocaleString() : ""}</small>
      `;

      const badge = document.createElement("span");
      badge.className = `badge ${task.priority}`;
      badge.textContent = task.priority;

      const actions = document.createElement("div");
      actions.className = "actions";

      const toggle = document.createElement("button");
      toggle.textContent = "✓";
      toggle.onclick = () => {
        task.done = !task.done;
        save();
        render();
      };

      const del = document.createElement("button");
      del.textContent = "×";
      del.onclick = () => {
        tasks.splice(i, 1);
        save();
        render();
      };

      actions.append(toggle, del);
      li.append(info, badge, actions);
      list.appendChild(li);
    });
}

addBtn.onclick = () => {
  const text = taskInput.value.trim();
  if (!text) return;

  const task = {
    text,
    reminder: timeInput.value || null,
    priority: priorityInput.value,
    done: false
  };

  tasks.push(task);
  save();
  scheduleReminder(task);

  taskInput.value = "";
  timeInput.value = "";
  render();
};

filterBtns.forEach(btn => {
  btn.onclick = () => {
    filterBtns.forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    filter = btn.dataset.filter;
    render();
  };
});

tasks.forEach(scheduleReminder);
render();
