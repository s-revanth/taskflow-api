const API = "/api/v1";
let token = localStorage.getItem("token");
let currentUser = null;
let currentPage = 1;

async function api(path, options = {}) {
  const headers = { "Content-Type": "application/json" };
  if (token) headers["Authorization"] = "Bearer " + token;

  const res = await fetch(API + path, { ...options, headers });
  const data = await res.json();

  if (!res.ok) {
    const msg = data.errors
      ? data.errors.map((e) => e.message).join(", ")
      : data.message;
    throw new Error(msg || "Request failed");
  }
  return data;
}

function showToast(message, type) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.className = "show " + type;
  setTimeout(() => (toast.className = ""), 3000);
}

function showTab(tab) {
  document.getElementById("login-form").style.display =
    tab === "login" ? "flex" : "none";
  document.getElementById("register-form").style.display =
    tab === "register" ? "flex" : "none";
  document.querySelectorAll(".tab").forEach((t) => t.classList.remove("active"));
  event.target.classList.add("active");
}

async function handleLogin(e) {
  e.preventDefault();
  try {
    const data = await api("/auth/login", {
      method: "POST",
      body: JSON.stringify({
        email: document.getElementById("login-email").value,
        password: document.getElementById("login-password").value,
      }),
    });
    token = data.token;
    localStorage.setItem("token", token);
    currentUser = data.user;
    showDashboard();
    showToast("Logged in", "success");
  } catch (err) {
    showToast(err.message, "error");
  }
}

async function handleRegister(e) {
  e.preventDefault();
  try {
    const data = await api("/auth/register", {
      method: "POST",
      body: JSON.stringify({
        name: document.getElementById("reg-name").value,
        email: document.getElementById("reg-email").value,
        password: document.getElementById("reg-password").value,
      }),
    });
    token = data.token;
    localStorage.setItem("token", token);
    currentUser = data.user;
    showDashboard();
    showToast("Account created", "success");
  } catch (err) {
    showToast(err.message, "error");
  }
}

function logout() {
  token = null;
  currentUser = null;
  localStorage.removeItem("token");
  document.getElementById("auth-section").style.display = "block";
  document.getElementById("dashboard").style.display = "none";
  document.getElementById("admin-section").style.display = "none";
  document.getElementById("user-info").style.display = "none";
}

async function showDashboard() {
  if (!currentUser) {
    try {
      const data = await api("/auth/me");
      currentUser = data.user;
    } catch {
      logout();
      return;
    }
  }

  document.getElementById("auth-section").style.display = "none";
  document.getElementById("dashboard").style.display = "block";
  document.getElementById("user-info").style.display = "flex";
  document.getElementById("user-name").textContent = currentUser.name;
  document.getElementById("user-role").textContent = currentUser.role;

  if (currentUser.role === "admin") {
    document.getElementById("admin-section").style.display = "block";
    loadUsers();
  }

  loadTasks();
}

async function loadTasks() {
  try {
    const status = document.getElementById("filter-status").value;
    const priority = document.getElementById("filter-priority").value;
    let query = `?page=${currentPage}&limit=10`;
    if (status) query += `&status=${status}`;
    if (priority) query += `&priority=${priority}`;

    const data = await api("/tasks" + query);
    renderTasks(data.data);
    renderPagination(data.pages);
  } catch (err) {
    showToast(err.message, "error");
  }
}

function renderTasks(tasks) {
  const container = document.getElementById("tasks-list");
  if (!tasks.length) {
    container.innerHTML = '<div class="empty-state">No tasks yet</div>';
    return;
  }

  container.innerHTML = tasks
    .map(
      (t) => `
    <div class="task-card priority-${t.priority}">
      <div class="task-info">
        <div class="task-title">${esc(t.title)}</div>
        ${t.description ? `<div style="font-size:13px;color:#666">${esc(t.description)}</div>` : ""}
        <div class="task-meta">
          <span class="status-${t.status}">${t.status.replace("_", " ")}</span>
          <span>${t.priority}</span>
          ${t.dueDate ? `<span>Due: ${new Date(t.dueDate).toLocaleDateString()}</span>` : ""}
        </div>
      </div>
      <div class="task-actions">
        <button class="btn-edit" onclick='editTask(${JSON.stringify(t).replace(/'/g, "&#39;")})'>Edit</button>
        <button class="btn-delete" onclick="deleteTask('${t._id}')">Delete</button>
      </div>
    </div>
  `
    )
    .join("");
}

function renderPagination(totalPages) {
  const container = document.getElementById("pagination");
  if (totalPages <= 1) {
    container.innerHTML = "";
    return;
  }
  let html = "";
  for (let i = 1; i <= totalPages; i++) {
    html += `<button class="${i === currentPage ? "active" : ""}" onclick="goToPage(${i})">${i}</button>`;
  }
  container.innerHTML = html;
}

function goToPage(page) {
  currentPage = page;
  loadTasks();
}

async function handleTaskSubmit(e) {
  e.preventDefault();
  const id = document.getElementById("task-id").value;
  const body = {
    title: document.getElementById("task-title").value,
    description: document.getElementById("task-desc").value,
    priority: document.getElementById("task-priority").value,
    status: document.getElementById("task-status").value,
  };
  const due = document.getElementById("task-due").value;
  if (due) body.dueDate = new Date(due).toISOString();

  try {
    if (id) {
      await api("/tasks/" + id, { method: "PUT", body: JSON.stringify(body) });
      showToast("Task updated", "success");
    } else {
      await api("/tasks", { method: "POST", body: JSON.stringify(body) });
      showToast("Task created", "success");
    }
    cancelEdit();
    loadTasks();
  } catch (err) {
    showToast(err.message, "error");
  }
}

function editTask(task) {
  document.getElementById("task-id").value = task._id;
  document.getElementById("task-title").value = task.title;
  document.getElementById("task-desc").value = task.description || "";
  document.getElementById("task-priority").value = task.priority;
  document.getElementById("task-status").value = task.status;
  document.getElementById("task-due").value = task.dueDate
    ? task.dueDate.split("T")[0]
    : "";
  document.getElementById("task-submit-btn").textContent = "Update Task";
  document.getElementById("task-cancel-btn").style.display = "inline-block";
}

function cancelEdit() {
  document.getElementById("task-form").reset();
  document.getElementById("task-id").value = "";
  document.getElementById("task-submit-btn").textContent = "Add Task";
  document.getElementById("task-cancel-btn").style.display = "none";
}

async function deleteTask(id) {
  if (!confirm("Delete this task?")) return;
  try {
    await api("/tasks/" + id, { method: "DELETE" });
    showToast("Task deleted", "success");
    loadTasks();
  } catch (err) {
    showToast(err.message, "error");
  }
}

async function loadUsers() {
  try {
    const data = await api("/auth/users");
    document.getElementById("users-list").innerHTML = data.data
      .map(
        (u) => `
      <div class="user-card">
        <span>${esc(u.name)} (${esc(u.email)})</span>
        <span class="badge">${u.role}</span>
      </div>`
      )
      .join("");
  } catch (err) {
    showToast(err.message, "error");
  }
}

function esc(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

if (token) {
  showDashboard();
}
