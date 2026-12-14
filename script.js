// Using getElementById() to select elements by their unique id
var taskInput = document.getElementById("task-input");
var addBtn = document.getElementById("add-btn");
var taskList = document.getElementById("task-list");
var clearAllBtn = document.getElementById("clear-all-btn");
var emptyMessage = document.getElementById("empty-message");
var taskStats = document.getElementById("task-stats");
var errorMessage = document.getElementById("error-message");

// Using querySelector() to select the main container element
var todoContainer = document.querySelector(".todo-container");

// =========================================================
// 2. Application State (Array to Store Tasks)
// =========================================================

// Each task will be stored as an object: { id, text, completed }
var tasks = [];
var nextTaskId = 1;

// =========================================================
// 3. Helper Functions
// =========================================================

// Show or hide the validation error message
function showError(message) {
  if (message) {
    errorMessage.textContent = message;
    errorMessage.classList.remove("hidden");
  } else {
    errorMessage.textContent = "";
    errorMessage.classList.add("hidden");
  }
}

// Update the task counters, empty message, and Clear All button
function updateUIState() {
  // Using getElementsByClassName() to get live collections of task items
  var allTaskItems = document.getElementsByClassName("task-item");
  var completedTaskItems = document.getElementsByClassName("completed");

  var totalCount = allTaskItems.length;
  var completedCount = completedTaskItems.length;
  var pendingCount = totalCount - completedCount;

  // Conditional statement to toggle the empty message and Clear All button
  if (totalCount === 0) {
    emptyMessage.classList.remove("hidden");
    clearAllBtn.classList.add("hidden");
    taskStats.innerHTML = "<strong>0</strong> tasks";
  } else {
    emptyMessage.classList.add("hidden");
    clearAllBtn.classList.remove("hidden");

    // Using innerHTML to display formatted task statistics
    taskStats.innerHTML =
      "<strong>" +
      totalCount +
      "</strong> total &bull; <strong>" +
      pendingCount +
      "</strong> pending &bull; <strong>" +
      completedCount +
      "</strong> completed";
  }
}

// =========================================================
// 4. Core Task Operations
// =========================================================

// Create a single task <li> element and attach its event listeners
function createTaskElement(task) {
  // Using createElement() to build the task card elements
  var listItem = document.createElement("li");
  listItem.classList.add("task-item");

  if (task.completed) {
    listItem.classList.add("completed");
  }

  // Left container holds the checkbox and task text
  var leftGroup = document.createElement("div");
  leftGroup.classList.add("task-left");

  // Checkbox to mark task as completed
  var checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.classList.add("task-checkbox");
  checkbox.checked = task.completed;

  // Span to display the task text safely
  var textSpan = document.createElement("span");
  textSpan.classList.add("task-text");
  textSpan.textContent = task.text;

  // Status badge to visually distinguish Pending vs Done
  var statusBadge = document.createElement("span");
  statusBadge.classList.add("status-badge");
  statusBadge.textContent = task.completed ? "Done" : "Pending";

  // Delete button for removing an individual task
  var deleteBtn = document.createElement("button");
  deleteBtn.type = "button";
  deleteBtn.classList.add("delete-btn");
  deleteBtn.innerHTML = "Delete";

  // Event listener: toggle completed state when checkbox changes
  checkbox.addEventListener("change", function () {
    // Toggle the "completed" class on the task card
    listItem.classList.toggle("completed");

    // Update the status badge text
    if (checkbox.checked) {
      statusBadge.textContent = "Done";
    } else {
      statusBadge.textContent = "Pending";
    }

    // Update the matching task object in the tasks array using a loop
    for (var i = 0; i < tasks.length; i++) {
      if (tasks[i].id === task.id) {
        tasks[i].completed = checkbox.checked;
        break;
      }
    }

    updateUIState();
  });

  // Event listener: delete this individual task when Delete is clicked
  deleteBtn.addEventListener("click", function () {
    // Remove the task card directly from the DOM using remove()
    listItem.remove();

    // Remove the task from the tasks array using a loop
    for (var i = 0; i < tasks.length; i++) {
      if (tasks[i].id === task.id) {
        tasks.splice(i, 1);
        break;
      }
    }

    updateUIState();
  });

  // Using appendChild() to assemble the task card structure
  leftGroup.appendChild(checkbox);
  leftGroup.appendChild(textSpan);

  listItem.appendChild(leftGroup);
  listItem.appendChild(statusBadge);
  listItem.appendChild(deleteBtn);

  return listItem;
}

// Add a new task from the input field
function addTask() {
  // Using .value to read the user's input and .trim() to remove extra spaces
  var taskText = taskInput.value.trim();

  // Conditional check: do not add empty tasks
  if (taskText === "") {
    showError("Please enter a task before adding.");
    taskInput.focus();
    return;
  }

  // Clear any previous error message
  showError("");

  // Create a new task object and push it into the tasks array
  var newTask = {
    id: nextTaskId,
    text: taskText,
    completed: false
  };
  nextTaskId = nextTaskId + 1;
  tasks.push(newTask);

  // Create the DOM element and append it to the task list
  var taskElement = createTaskElement(newTask);
  taskList.appendChild(taskElement);

  // Clear the input field using .value and return focus for quick entry
  taskInput.value = "";
  taskInput.focus();

  // Refresh counters and empty-state visibility
  updateUIState();
}

// Clear all tasks from both the array and the DOM
function clearAllTasks() {
  // Empty the tasks array
  tasks = [];

  // Remove all task cards from the DOM using innerHTML
  taskList.innerHTML = "";

  // Refresh counters and show the empty message
  updateUIState();
  taskInput.focus();
}

// =========================================================
// 5. Event Listeners
// =========================================================

// Add task when the "Add Task" button is clicked
addBtn.addEventListener("click", addTask);

// Also add task when the user presses Enter inside the input field
taskInput.addEventListener("keydown", function (event) {
  if (event.key === "Enter") {
    addTask();
  }
});

// Hide error message as soon as the user starts typing
taskInput.addEventListener("input", function () {
  if (taskInput.value.trim() !== "") {
    showError("");
  }
});

// Clear all tasks when the "Clear All" button is clicked
clearAllBtn.addEventListener("click", clearAllTasks);

// =========================================================
// 6. Initialize Application
// =========================================================

// Set initial empty state when the page loads
if (todoContainer) {
  updateUIState();
}
