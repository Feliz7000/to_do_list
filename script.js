// Get the HTML elements we need to work with
const todoForm = document.getElementById('todo-form');
const todoInput = document.getElementById('todo-input');
const todoList = document.getElementById('todo-list');

// 1. Load tasks from localStorage when the page loads
document.addEventListener('DOMContentLoaded', loadTodos);

// 2. Listen for the form submission to add a new task
todoForm.addEventListener('submit', function(event) {
    event.preventDefault(); // Prevents the page from reloading

    const taskText = todoInput.value.trim(); // Get the text and remove whitespace

    if (taskText !== '') {
        addTodoItem(taskText); // Add the new task to the list
        saveTodoToLocalStorage(taskText); // Save the task
        todoInput.value = ''; // Clear the input field
    }
});

// Function to create and add a new to-do item to the list
function addTodoItem(taskText, isCompleted = false) {
    // Create the list item element
    const li = document.createElement('li');
    li.className = 'todo-item';
    if (isCompleted) {
        li.classList.add('completed');
    }

    // Create the span for the task text
    const span = document.createElement('span');
    span.textContent = taskText;
    span.addEventListener('click', function() {
        li.classList.toggle('completed');
        updateTodoInLocalStorage(taskText, li.classList.contains('completed'));
    });

    // Create the delete button
    const deleteBtn = document.createElement('button');
    deleteBtn.textContent = 'Delete';
    deleteBtn.className = 'delete-btn';
    deleteBtn.addEventListener('click', function() {
        todoList.removeChild(li);
        removeTodoFromLocalStorage(taskText);
    });

    // Add the span and button to the list item, and the item to the list
    li.appendChild(span);
    li.appendChild(deleteBtn);
    todoList.appendChild(li);
}

// --- LocalStorage Functions ---

// Function to get all todos from localStorage
function getTodosFromLocalStorage() {
    return JSON.parse(localStorage.getItem('todos')) || [];
}

// Function to load and display todos from localStorage
function loadTodos() {
    const todos = getTodosFromLocalStorage();
    todos.forEach(todo => {
        addTodoItem(todo.text, todo.completed);
    });
}

// Function to save a new todo to localStorage
function saveTodoToLocalStorage(taskText) {
    const todos = getTodosFromLocalStorage();
    todos.push({ text: taskText, completed: false });
    localStorage.setItem('todos', JSON.stringify(todos));
}

// Function to remove a todo from localStorage
function removeTodoFromLocalStorage(taskText) {
    let todos = getTodosFromLocalStorage();
    todos = todos.filter(todo => todo.text !== taskText);
    localStorage.setItem('todos', JSON.stringify(todos));
}

// Function to update a todo's completed status in localStorage
function updateTodoInLocalStorage(taskText, isCompleted) {
    let todos = getTodosFromLocalStorage();
    const todoToUpdate = todos.find(todo => todo.text === taskText);
    if (todoToUpdate) {
        todoToUpdate.completed = isCompleted;
    }
    localStorage.setItem('todos', JSON.stringify(todos));
}