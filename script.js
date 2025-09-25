// Get the HTML elements we need to work with
const todoForm = document.getElementById('todo-form');
const todoInput = document.getElementById('todo-input');
const todoDue = document.getElementById('todo-due');
const todoPriority = document.getElementById('todo-priority');
const todoList = document.getElementById('todo-list');
const searchInput = document.getElementById('search-input');
const filterButtons = document.querySelectorAll('.filter-btn');
const clearCompletedBtn = document.getElementById('clear-completed');
const totalCountEl = document.getElementById('total-count');
const pendingCountEl = document.getElementById('pending-count');
const completedCountEl = document.getElementById('completed-count');

// Load tasks when the page loads
document.addEventListener('DOMContentLoaded', () => {
    loadTodos();
    attachFilterHandlers();
});

// Listen for the form submission to add a new task
todoForm.addEventListener('submit', function(event) {
    event.preventDefault(); // Prevents the page from reloading

    const taskText = todoInput.value.trim(); // Get the text and remove whitespace
    const dueDate = todoDue.value || null;
    const priority = todoPriority.value || 'medium';

    if (taskText !== '') {
        const todo = { id: generateId(), text: taskText, completed: false, due: dueDate, priority };
        addTodoItem(todo);
        saveTodoToLocalStorage(todo);
        todoForm.reset();
        updateCounts();
    }
});

// Search handler
searchInput.addEventListener('input', () => renderTodos(getTodosFromLocalStorage()));

// Clear completed
clearCompletedBtn.addEventListener('click', () => {
    let todos = getTodosFromLocalStorage();
    todos = todos.filter(t => !t.completed);
    localStorage.setItem('todos', JSON.stringify(todos));
    renderTodos(todos);
});

// Utility: generate simple unique id
function generateId() {
    return 't-' + Date.now() + '-' + Math.random().toString(36).slice(2, 9);
}

// Function to create and add a new to-do item to the list
function addTodoItem(todo) {
    const li = document.createElement('li');
    li.className = 'todo-item';
    li.dataset.id = todo.id;
    if (todo.completed) li.classList.add('completed');

    const left = document.createElement('div');
    left.className = 'left';

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = !!todo.completed;
    checkbox.addEventListener('change', () => {
        todo.completed = checkbox.checked;
        updateTodoInLocalStorage(todo.id, { completed: todo.completed });
        li.classList.toggle('completed', todo.completed);
        updateCounts();
    });

    const span = document.createElement('span');
    span.textContent = todo.text;
    span.className = 'task-text';
    span.addEventListener('dblclick', () => startEdit(todo, span));

    left.appendChild(checkbox);
    left.appendChild(span);

    const meta = document.createElement('div');
    meta.className = 'meta';
    if (todo.due) {
        const due = document.createElement('small');
        due.className = 'due';
        due.textContent = formatDue(todo.due);
        meta.appendChild(due);
    }
    const pr = document.createElement('small');
    pr.className = 'priority ' + todo.priority;
    pr.textContent = todo.priority;
    meta.appendChild(pr);

    const editBtn = document.createElement('button');
    editBtn.textContent = 'Edit';
    editBtn.className = 'edit-btn';
    editBtn.addEventListener('click', () => startEdit(todo, span));

    const deleteBtn = document.createElement('button');
    deleteBtn.textContent = 'Delete';
    deleteBtn.className = 'delete-btn';
    deleteBtn.addEventListener('click', () => {
        removeTodoFromLocalStorage(todo.id);
        renderTodos(getTodosFromLocalStorage());
    });

    const right = document.createElement('div');
    right.className = 'right';
    right.appendChild(meta);
    right.appendChild(editBtn);
    right.appendChild(deleteBtn);

    li.appendChild(left);
    li.appendChild(right);
    todoList.appendChild(li);
}

function startEdit(todo, spanEl) {
    const li = spanEl.closest('li');
    const leftEl = li.querySelector('.left');

    // Build edit form (text, date, priority, save/cancel)
    const form = document.createElement('div');
    form.className = 'edit-form';

    const textInput = document.createElement('input');
    textInput.type = 'text';
    textInput.value = todo.text;
    textInput.className = 'edit-input';

    const dateInput = document.createElement('input');
    dateInput.type = 'date';
    dateInput.value = todo.due || '';
    dateInput.className = 'edit-date';

    const prSelect = document.createElement('select');
    prSelect.className = 'edit-priority';
    ['low', 'medium', 'high'].forEach(p => {
        const opt = document.createElement('option');
        opt.value = p;
        opt.textContent = p.charAt(0).toUpperCase() + p.slice(1);
        if (p === (todo.priority || 'medium')) opt.selected = true;
        prSelect.appendChild(opt);
    });

    const saveBtn = document.createElement('button');
    saveBtn.className = 'save-btn';
    saveBtn.textContent = 'Save';

    const cancelBtn = document.createElement('button');
    cancelBtn.className = 'cancel-btn';
    cancelBtn.textContent = 'Cancel';

    form.appendChild(textInput);
    form.appendChild(dateInput);
    form.appendChild(prSelect);
    form.appendChild(saveBtn);
    form.appendChild(cancelBtn);

    // Replace left area with edit form
    leftEl.replaceWith(form);
    textInput.focus();

    function finishSave() {
        const newText = textInput.value.trim();
        const newDue = dateInput.value || null;
        const newPr = prSelect.value || 'medium';
        if (newText) {
            updateTodoInLocalStorage(todo.id, { text: newText, due: newDue, priority: newPr });
        }
        renderTodos(getTodosFromLocalStorage());
    }

    function finishCancel() {
        renderTodos(getTodosFromLocalStorage());
    }

    saveBtn.addEventListener('click', finishSave);
    cancelBtn.addEventListener('click', finishCancel);

    textInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') finishSave();
        if (e.key === 'Escape') finishCancel();
    });
    dateInput.addEventListener('keydown', (e) => { if (e.key === 'Escape') finishCancel(); });
    prSelect.addEventListener('keydown', (e) => { if (e.key === 'Escape') finishCancel(); });
}

function formatDue(due) {
    try {
        const dt = new Date(due + 'T00:00:00');
        return dt.toLocaleDateString();
    } catch (e) {
        return due;
    }
}

// --- LocalStorage Functions ---

// Function to get all todos from localStorage
// --- LocalStorage Functions ---
// Function to get all todos from localStorage
function getTodosFromLocalStorage() {
    try {
        return JSON.parse(localStorage.getItem('todos')) || [];
    } catch (e) {
        return [];
    }
}

// Function to load and display todos from localStorage
// Function to load and display todos from localStorage
function loadTodos() {
    const todos = getTodosFromLocalStorage();
    renderTodos(todos);
    updateCounts();
}

// Function to save a new todo to localStorage

// Function to save a new todo to localStorage
function saveTodoToLocalStorage(todo) {
    const todos = getTodosFromLocalStorage();
    todos.push(todo);
    localStorage.setItem('todos', JSON.stringify(todos));
}

// Function to remove a todo from localStorage

// Function to remove a todo from localStorage by id
function removeTodoFromLocalStorage(id) {
    let todos = getTodosFromLocalStorage();
    todos = todos.filter(todo => todo.id !== id);
    localStorage.setItem('todos', JSON.stringify(todos));
}

// Function to update a todo by id with partial updates
function updateTodoInLocalStorage(id, changes) {
    const todos = getTodosFromLocalStorage();
    const idx = todos.findIndex(t => t.id === id);
    if (idx !== -1) {
        todos[idx] = { ...todos[idx], ...changes };
        localStorage.setItem('todos', JSON.stringify(todos));
    }
}

// Render helpers: apply filters and search
function renderTodos(todos) {
    // apply filter
    const activeFilter = document.querySelector('.filter-btn.active')?.dataset.filter || 'all';
    let out = todos.slice();

    const today = new Date();
    const startOfWeek = new Date();
    startOfWeek.setDate(today.getDate() - today.getDay());
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 6);

    if (activeFilter === 'today') {
        out = out.filter(t => t.due && isSameDay(new Date(t.due), today));
    } else if (activeFilter === 'week') {
        out = out.filter(t => t.due && new Date(t.due) >= startOfWeek && new Date(t.due) <= endOfWeek);
    } else if (activeFilter === 'overdue') {
        out = out.filter(t => t.due && new Date(t.due) < today && !t.completed);
    }

    const q = searchInput.value.trim().toLowerCase();
    if (q) out = out.filter(t => t.text.toLowerCase().includes(q));

    // sort: by completed, priority, due date
    out.sort((a, b) => {
        if (a.completed !== b.completed) return a.completed ? 1 : -1;
        const prio = { high: 0, medium: 1, low: 2 };
        if (prio[a.priority] !== prio[b.priority]) return prio[a.priority] - prio[b.priority];
        if (a.due && b.due) return new Date(a.due) - new Date(b.due);
        if (a.due) return -1;
        if (b.due) return 1;
        return 0;
    });

    // clear list and append
    todoList.innerHTML = '';
    out.forEach(addTodoItem);
    updateCounts();
}

function isSameDay(a, b) {
    return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

function attachFilterHandlers() {
    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            filterButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            renderTodos(getTodosFromLocalStorage());
        });
    });
}

function updateCounts() {
    const todos = getTodosFromLocalStorage();
    totalCountEl.textContent = todos.length;
    completedCountEl.textContent = todos.filter(t => t.completed).length;
    pendingCountEl.textContent = todos.filter(t => !t.completed).length;
}