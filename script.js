// Get the HTML elements we need
const inputBox = document.getElementById("input-box");
const dateInput = document.getElementById("task-date");
const searchBox = document.getElementById("search-box");
const listContainer = document.getElementById("list-container");
const taskCounter = document.getElementById("task-counter");
const progressBar = document.getElementById("progress-bar");

// Array to store all our tasks
let todos = [];

// Function to save tasks to localStorage
function saveData() {
  // Convert array to text format (JSON) and save it
  localStorage.setItem("MyTodos", JSON.stringify(todos));
}

// Function to load tasks from localStorage
function loadData() {
  // Get saved data from localStorage
  const savedData = localStorage.getItem("MyTodos");

  // Check if there is any saved data
  if (savedData) {
    // Convert text back to array
    todos = JSON.parse(savedData).map((t) => ({ date: null, ...t })); // ensures date exists
  }
}

// Function to load dark mode preference
function loadDarkMode() {
  const darkMode = localStorage.getItem("darkMode");
  if (darkMode === "enabled") {
    document.body.className = "dark-mode";
    document.querySelector(".dark-mode-toggle").textContent = "☀️ Light Mode";
  }
}

// Function to toggle dark mode
function toggleDarkMode() {
  const body = document.body;
  const button = document.querySelector(".dark-mode-toggle");

  if (body.classList.contains("light-mode")) {
    // Switch to dark mode
    body.className = "dark-mode";
    button.textContent = "☀️ Light Mode";
    localStorage.setItem("darkMode", "enabled");
  } else {
    // Switch to light mode
    body.className = "light-mode";
    button.textContent = "🌙 Dark Mode";
    localStorage.setItem("darkMode", "disabled");
  }
}

// Function to update task counter and progress bar
function updateCounter() {
  const totalTasks = todos.length;
  const completedTasks = todos.filter(function (task) {
    return task.completed;
  }).length;

  const percent =
    totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);

  taskCounter.textContent = `You have ${totalTasks} tasks (${completedTasks} completed)`;

  // Update progress bar if present
  const bar = document.getElementById("progress-bar");
  if (bar) {
    bar.style.width = percent + "%";
    bar.title = percent + "% completed";
  }
}

// Function to add a new task
function addTask() {
  // Get the text from input box and remove extra spaces
  const taskText = inputBox.value.trim();
  const dueDate = dateInput ? dateInput.value : null; // READ date input
  // Check if input is empty
  if (taskText === "") {
    alert("Please enter a task!");
    return;
  }

  // Check if task already exists (case-insensitive)
  const taskExists = todos.some(function (task) {
    return task.text.toLowerCase() === taskText.toLowerCase();
  });

  if (taskExists) {
    alert("This task already exists!");
    return;
  }

  // Add task object to our array (with completed status)
  todos.push({
    text: taskText,
    completed: false,
    date: dueDate || null,
  });

  // Clear the input box and date input
  inputBox.value = "";
  if (dateInput) dateInput.value = "";

  // Save to localStorage
  saveData();

  // Update the display
  displayTasks();
  updateCounter();

  // If due today, show quick notification (if permission granted)
  if (dueDate) {
    const today = new Date().toISOString().split("T")[0];
    if (dueDate === today) {
      showNotification("📅 Task due today", taskText);
    }
  }
}

// Function to toggle task completion
function toggleComplete(index) {
  // Toggle the completed status
  todos[index].completed = !todos[index].completed;

  // Save to localStorage
  saveData();

  // Update the display
  displayTasks();
  updateCounter();
}

// Function to delete a task
function deleteTask(index) {
  // Ask for confirmation before deleting
  if (confirm("Are you sure you want to delete this task?")) {
    // Remove the task from array at the given index
    todos.splice(index, 1);

    // Save to localStorage
    saveData();

    // Update the display
    displayTasks();
    updateCounter();
  }
}

// Function to edit a task
function editTask(index) {
  // Get the current task text
  const currentTask = todos[index].text;

  // Ask user for new text (show current text as default)
  const newTask = prompt("Edit your task:", currentTask);

  // Check if user entered something and didn't cancel
  if (newTask !== null && newTask.trim() !== "") {
    const trimmedTask = newTask.trim();

    // Check if the new task already exists (excluding current task)
    const taskExists = todos.some(function (task, i) {
      return (
        i !== index && task.text.toLowerCase() === trimmedTask.toLowerCase()
      );
    });

    if (taskExists) {
      alert("This task already exists!");
      return;
    }

    // Update the task text in array
    todos[index].text = trimmedTask;

    // Save to localStorage
    saveData();

    // Update the display
    displayTasks();
  }
}

// Function to clear all tasks
function clearAllTasks() {
  // Check if there are any tasks
  if (todos.length === 0) {
    alert("No tasks to clear!");
    return;
  }

  // Ask for confirmation
  if (confirm("Are you sure you want to delete ALL tasks?")) {
    // Clear the array
    todos = [];

    // Save to localStorage
    saveData();

    // Update the display
    displayTasks();
    updateCounter();
  }
}

// Function to filter tasks based on search
function filterTasks() {
  const searchText = searchBox.value.toLowerCase();
  displayTasks(searchText);
}

// Function to display all tasks on the page
function displayTasks(searchFilter = "") {
  // Clear the current list
  listContainer.innerHTML = "";

  // Filter tasks based on search
  const filteredTodos = todos.filter(function (task) {
    return task.text.toLowerCase().includes(searchFilter);
  });

  // Check if there are no tasks to display
  if (filteredTodos.length === 0) {
    const noTaskMsg = document.createElement("div");
    noTaskMsg.className = "no-tasks";
    noTaskMsg.textContent = searchFilter
      ? "No tasks found"
      : "No tasks yet. Add one above!";
    listContainer.appendChild(noTaskMsg);
    return;
  }

  // Loop through each filtered task and create list items
  for (let i = 0; i < todos.length; i++) {
    // Skip tasks that don't match search filter
    if (!todos[i].text.toLowerCase().includes(searchFilter)) {
      continue;
    }

    // Create a new list item
    let li = document.createElement("li");

    // Add completed class if task is completed
    if (todos[i].completed) {
      li.className = "completed";
    }

    // Create checkbox
    let checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "checkbox";
    checkbox.checked = todos[i].completed;
    checkbox.onchange = function () {
      toggleComplete(i);
    };

    // Create a span for the task text
    let taskText = document.createElement("span");
    taskText.className = "task-text";
    taskText.innerText = todos[i].text;

    // Show due date if available(chat GPT)
    if (todos[i].date) {
      const dateSpan = document.createElement("small");
      dateSpan.className = "due-date";
      dateSpan.textContent = "📅 " + todos[i].date;

      const today = new Date().toISOString().split("T")[0];
      if (todos[i].date < today && !todos[i].completed) {
        dateSpan.style.color = "red";
        dateSpan.textContent += " ⚠️ Overdue";
      } else if (todos[i].date === today && !todos[i].completed) {
        dateSpan.style.color = "#d2691e"; // highlight for today
        dateSpan.textContent += " — Today";
      }

      li.appendChild(dateSpan);
    }

    // Create a div to hold the buttons
    let buttonDiv = document.createElement("div");
    buttonDiv.className = "task-buttons";

    // Create Edit button
    let editBtn = document.createElement("button");
    editBtn.innerText = "Edit";
    editBtn.className = "edit-btn";
    editBtn.onclick = function () {
      editTask(i);
    };

    // Create Delete button
    let deleteBtn = document.createElement("button");
    deleteBtn.innerText = "Delete";
    deleteBtn.className = "delete-btn";
    deleteBtn.onclick = function () {
      deleteTask(i);
    };

    // Add buttons to button div
    buttonDiv.appendChild(editBtn);
    buttonDiv.appendChild(deleteBtn);

    // Add all elements to list item
    li.appendChild(checkbox);
    li.appendChild(taskText);
    li.appendChild(buttonDiv);

    // Add the list item to the container
    listContainer.appendChild(li);
  }
}

// Notification helpers and reminders(chat GPT)
function requestNotificationPermission() {
  if (!("Notification" in window)) return;
  if (Notification.permission === "default") Notification.requestPermission();
}

function showNotification(title, body) {
  if (!("Notification" in window)) return;
  if (Notification.permission === "granted") {
    try {
      new Notification(title, { body: body });
    } catch (e) {
      console.warn("Notification failed:", e);
    }
  }
}

// Notify for tasks due today that are not completed
function checkReminders() {
  if (!("Notification" in window)) return;
  const today = new Date().toISOString().split("T")[0];
  todos.forEach(function (task) {
    if (task.date === today && !task.completed) {
      showNotification("⏰ Task due today", task.text);
    }
  });
}

// Allow pressing Enter key to add task
inputBox.addEventListener("keypress", function (event) {
  if (event.key === "Enter") {
    addTask();
  }
});

// Load saved tasks and dark mode preference when page loads
loadData();
loadDarkMode();

// Request permission and run initial notifications and check reminders
requestNotificationPermission();
checkReminders();

// Re-check every hour
setInterval(checkReminders, 3600000);

displayTasks();
updateCounter();

