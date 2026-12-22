
// 1. Select HTML elements
var taskInput = document.getElementById("task-input");
var addBtn = document.getElementById("add-btn");
var taskList = document.getElementById("task-list");
var clearAllBtn = document.getElementById("clear-all-btn");
var emptyMessage = document.getElementById("empty-message");
var taskStats = document.getElementById("task-stats");
var errorMessage = document.getElementById("error-message");

var todoContainer = document.querySelector(".todo-container");

// Backend API URL
const API_URL = "https://to-do-list-oxyk.onrender.com/tasks";

// Store tasks fetched from the backend
var tasks = [];


// 2. Helper functions

function showError(message) {
    if (message) {
        errorMessage.textContent = message;
        errorMessage.classList.remove("hidden");
    } else {
        errorMessage.textContent = "";
        errorMessage.classList.add("hidden");
    }
}


// Update task counters and empty state
function updateUIState() {
    var allTaskItems = document.getElementsByClassName("task-item");
    var completedTaskItems = document.getElementsByClassName("completed");

    var totalCount = allTaskItems.length;
    var completedCount = completedTaskItems.length;
    var pendingCount = totalCount - completedCount;

    if (totalCount === 0) {
        emptyMessage.classList.remove("hidden");
        clearAllBtn.classList.add("hidden");
        taskStats.innerHTML = "<strong>0</strong> tasks";
    } else {
        emptyMessage.classList.add("hidden");
        clearAllBtn.classList.remove("hidden");

        taskStats.innerHTML =
            "<strong>" + totalCount +
            "</strong> total &bull; <strong>" +
            pendingCount +
            "</strong> pending &bull; <strong>" +
            completedCount +
            "</strong> completed";
    }
}


// 3. GET - Fetch all tasks from MySQL

async function getTasks() {
    try {
        var response = await fetch(API_URL);
        var data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Could not fetch tasks");
        }

        // Convert database task format into frontend format
        tasks = data.tasks.map(function (task) {
            return {
                id: task.id,
                text: task.title,
                completed: Boolean(task.completed)
            };
        });

        // Clear old DOM elements
        taskList.innerHTML = "";

        // Display every task
        tasks.forEach(function (task) {
            var taskElement = createTaskElement(task);
            taskList.appendChild(taskElement);
        });

        updateUIState();

    } catch (error) {
        showError("Unable to load tasks. Check your backend server.");
        console.error(error);
    }
}


// 4. Create a task HTML element

function createTaskElement(task) {
    var listItem = document.createElement("li");
    listItem.classList.add("task-item");

    if (task.completed) {
        listItem.classList.add("completed");
    }

    var leftGroup = document.createElement("div");
    leftGroup.classList.add("task-left");

    var checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.classList.add("task-checkbox");
    checkbox.checked = task.completed;

    var textSpan = document.createElement("span");
    textSpan.classList.add("task-text");
    textSpan.textContent = task.text;

    var statusBadge = document.createElement("span");
    statusBadge.classList.add("status-badge");
    statusBadge.textContent = task.completed ? "Done" : "Pending";

    var deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.classList.add("delete-btn");
    deleteBtn.textContent = "Delete";


    // PATCH - Update task completion status
    checkbox.addEventListener("change", async function () {
        var newStatus = checkbox.checked;

        try {
            var response = await fetch(API_URL + "/" + task.id, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    completed: newStatus
                })
            });

            var data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Could not update task");
            }

            task.completed = newStatus;

            listItem.classList.toggle("completed", newStatus);
            statusBadge.textContent = newStatus ? "Done" : "Pending";

            updateUIState();

        } catch (error) {
            checkbox.checked = !newStatus;
            showError(error.message);
            console.error(error);
        }
    });


    // DELETE - Delete individual task
    deleteBtn.addEventListener("click", async function () {
        try {
            var response = await fetch(API_URL + "/" + task.id, {
                method: "DELETE"
            });

            var data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Could not delete task");
            }

            // Remove task from frontend only after backend succeeds
            tasks = tasks.filter(function (item) {
                return item.id !== task.id;
            });

            listItem.remove();
            updateUIState();

        } catch (error) {
            showError(error.message);
            console.error(error);
        }
    });


    leftGroup.appendChild(checkbox);
    leftGroup.appendChild(textSpan);

    listItem.appendChild(leftGroup);
    listItem.appendChild(statusBadge);
    listItem.appendChild(deleteBtn);

    return listItem;
}


// 5. POST - Add a new task

async function addTask() {
    var taskText = taskInput.value.trim();

    if (taskText === "") {
        showError("Please enter a task before adding.");
        taskInput.focus();
        return;
    }

    showError("");

    try {
        var response = await fetch(API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                title: taskText
            })
        });

        var data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Could not add task");
        }

        var newTask = {
            id: data.task.id,
            text: data.task.title,
            completed: Boolean(data.task.completed)
        };

        tasks.push(newTask);

        var taskElement = createTaskElement(newTask);
        taskList.appendChild(taskElement);

        taskInput.value = "";
        taskInput.focus();

        updateUIState();

    } catch (error) {
        showError(error.message);
        console.error(error);
    }
}


// 6. DELETE - Clear all tasks

async function clearAllTasks() {
    showError("");

    try {
        // Send DELETE requests for all existing tasks
        var deleteRequests = tasks.map(function (task) {
            return fetch(API_URL + "/" + task.id, {
                method: "DELETE"
            }).then(async function (response) {
                var data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || "Could not delete a task");
                }
            });
        });

        await Promise.all(deleteRequests);

        tasks = [];
        taskList.innerHTML = "";

        updateUIState();
        taskInput.focus();

    } catch (error) {
        showError("Some tasks could not be deleted. Refresh the page to sync.");
        console.error(error);

        // Reload actual database state
        await getTasks();
    }
}


// 7. Event listeners

addBtn.addEventListener("click", addTask);

taskInput.addEventListener("keydown", function (event) {
    if (event.key === "Enter") {
        addTask();
    }
});

taskInput.addEventListener("input", function () {
    if (taskInput.value.trim() !== "") {
        showError("");
    }
});

clearAllBtn.addEventListener("click", clearAllTasks);


// 8. Initialize application

if (todoContainer) {
    getTasks();
}
