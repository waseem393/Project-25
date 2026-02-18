let data = JSON.parse(localStorage.getItem("missionData")) || { projects: [] };
let currentProject = null;

function save() {
  localStorage.setItem("missionData", JSON.stringify(data));
}

function addProject() {
  const name = prompt("Mission name:");
  if (!name) return;

  data.projects.push({
    id: Date.now(),
    name,
    tasks: []
  });

  save();
  renderProjects();
}

function renderProjects() {
  const list = document.getElementById("projectList");
  list.innerHTML = "";

  data.projects.forEach(project => {
    const div = document.createElement("div");
    div.className = "project-item";
    div.innerText = project.name;
    div.onclick = () => selectProject(project.id);
    list.appendChild(div);
  });
}

function selectProject(id) {
  currentProject = data.projects.find(p => p.id === id);
  document.getElementById("projectTitle").innerText = currentProject.name;
  renderTasks();
}

function addTask() {
  if (!currentProject) return alert("Select a mission first!");

  const title = prompt("Task title:");
  const priority = prompt("Priority (high/medium/low):", "medium");
  const due = prompt("Due date (YYYY-MM-DD):");

  currentProject.tasks.push({
    id: Date.now(),
    title,
    priority,
    due,
    status: "backlog",
    createdAt: new Date().toISOString()
  });

  save();
  renderTasks();
}

function renderTasks() {
  ["backlog","active","testing","completed"].forEach(s => {
    document.getElementById(s).innerHTML = "";
  });

  currentProject.tasks.forEach(task => {
    const div = document.createElement("div");
    div.className = `task ${task.priority}`;
    div.innerHTML = `
      <strong>${task.title}</strong>
      <div>📅 ${task.due || "No due date"}</div>
      ${checkRisk(task)}
    `;

    div.onclick = () => advanceTask(task.id);

    document.getElementById(task.status).appendChild(div);
  });

  updateEnergy();
}

function advanceTask(id) {
  const stages = ["backlog","active","testing","completed"];
  const task = currentProject.tasks.find(t => t.id === id);
  const index = stages.indexOf(task.status);
  if (index < stages.length - 1) {
    task.status = stages[index + 1];
  }
  save();
  renderTasks();
}

function checkRisk(task) {
  if (!task.due || task.status === "completed") return "";
  const today = new Date();
  const dueDate = new Date(task.due);
  const diff = (dueDate - today) / (1000*60*60*24);

  if (diff < 0) return `<div class="risk">⚠️ Overdue</div>`;
  if (diff <= 2) return `<div class="risk">⚠️ Risk</div>`;
  return "";
}

function updateEnergy() {
  const total = currentProject.tasks.length;
  const done = currentProject.tasks.filter(t => t.status === "completed").length;
  const percent = total ? Math.round((done/total)*100) : 0;

  const ring = document.getElementById("energyFill");
  document.querySelector(".energy-ring").style.background =
    `conic-gradient(#3b82f6 ${percent}%, #1e293b 0%)`;

  document.getElementById("energyText").innerText = percent + "%";
}

renderProjects();
