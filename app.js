// Tony Dashboard - Kanban Board
// Data stored in localStorage (browser) for client-side persistence

const DATA_KEY = 'tony-dashboard-tasks';

// Initialize tasks from localStorage
let tasks = JSON.parse(localStorage.getItem(DATA_KEY)) || [];

// DOM Elements
const board = document.querySelector('.board');
const taskLists = document.querySelectorAll('.task-list');
const modal = document.getElementById('task-modal');
const modalTitle = document.getElementById('modal-title');
const taskForm = document.getElementById('task-form');
const addTaskBtn = document.getElementById('add-task-btn');
const closeBtn = document.querySelector('.close-btn');
const deleteBtn = document.getElementById('delete-task-btn');

// Form fields
const taskIdField = document.getElementById('task-id');
const titleField = document.getElementById('task-title');
const descriptionField = document.getElementById('task-description');
const dueDateField = document.getElementById('task-due-date');
const statusField = document.getElementById('task-status');

// Initialize the board
function init() {
    renderAllTasks();
    setupDragAndDrop();
    setupEventListeners();
}

// Render all tasks to the board
function renderAllTasks() {
    // Clear all task lists
    taskLists.forEach(list => list.innerHTML = '');
    
    // Render each task
    tasks.forEach(task => {
        const taskCard = createTaskCard(task);
        const taskList = document.querySelector(`.task-list[data-status="${task.status}"]`);
        if (taskList) {
            taskList.appendChild(taskCard);
        }
    });
    
    // Update counts
    updateTaskCounts();
}

// Create a task card element
function createTaskCard(task) {
    const card = document.createElement('div');
    card.className = 'task-card';
    card.draggable = true;
    card.dataset.taskId = task.id;
    
    let dueDateHtml = '';
    if (task.dueDate) {
        const dueClass = getDueDateClass(task.dueDate);
        const formattedDate = formatDate(task.dueDate);
        dueDateHtml = `<div class="due-date ${dueClass}">📅 ${formattedDate}</div>`;
    }
    
    card.innerHTML = `
        <h3>${escapeHtml(task.title)}</h3>
        ${task.description ? `<p>${escapeHtml(task.description)}</p>` : ''}
        ${dueDateHtml}
    `;
    
    // Click to edit
    card.addEventListener('click', () => openEditModal(task));
    
    // Drag events
    card.addEventListener('dragstart', handleDragStart);
    card.addEventListener('dragend', handleDragEnd);
    
    return card;
}

// Get CSS class for due date (overdue, soon, or normal)
function getDueDateClass(dueDate) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const due = new Date(dueDate);
    const diffDays = Math.ceil((due - today) / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) return 'overdue';
    if (diffDays <= 3) return 'soon';
    return '';
}

// Format date for display
function formatDate(dateStr) {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Update task counts in column headers
function updateTaskCounts() {
    const statuses = ['backlog', 'in-progress', 'in-review', 'done'];
    statuses.forEach(status => {
        const count = tasks.filter(t => t.status === status).length;
        const column = document.querySelector(`.column[data-status="${status}"]`);
        if (column) {
            column.querySelector('.task-count').textContent = count;
        }
    });
}

// Save tasks to localStorage
function saveTasks() {
    localStorage.setItem(DATA_KEY, JSON.stringify(tasks));
}

// Setup event listeners
function setupEventListeners() {
    // Open modal for new task
    addTaskBtn.addEventListener('click', openNewTaskModal);
    
    // Close modal
    closeBtn.addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
    });
    
    // Form submit
    taskForm.addEventListener('submit', handleFormSubmit);
    
    // Delete task
    deleteBtn.addEventListener('click', handleDelete);
    
    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeModal();
        if (e.key === 'n' && e.ctrlKey) {
            e.preventDefault();
            openNewTaskModal();
        }
    });
}

// Open modal for new task
function openNewTaskModal() {
    modalTitle.textContent = 'New Task';
    taskForm.reset();
    taskIdField.value = '';
    deleteBtn.classList.add('hidden');
    modal.classList.remove('hidden');
    titleField.focus();
}

// Open modal for editing existing task
function openEditModal(task) {
    modalTitle.textContent = 'Edit Task';
    taskIdField.value = task.id;
    titleField.value = task.title;
    descriptionField.value = task.description || '';
    dueDateField.value = task.dueDate || '';
    statusField.value = task.status;
    deleteBtn.classList.remove('hidden');
    modal.classList.remove('hidden');
    titleField.focus();
}

// Close modal
function closeModal() {
    modal.classList.add('hidden');
    taskForm.reset();
}

// Handle form submission
function handleFormSubmit(e) {
    e.preventDefault();
    
    const taskData = {
        title: titleField.value.trim(),
        description: descriptionField.value.trim(),
        dueDate: dueDateField.value || null,
        status: statusField.value
    };
    
    const existingId = taskIdField.value;
    
    if (existingId) {
        // Update existing task
        const index = tasks.findIndex(t => t.id === existingId);
        if (index !== -1) {
            tasks[index] = { ...tasks[index], ...taskData };
        }
    } else {
        // Create new task
        const newTask = {
            id: generateId(),
            ...taskData,
            createdAt: new Date().toISOString()
        };
        tasks.push(newTask);
    }
    
    saveTasks();
    renderAllTasks();
    closeModal();
}

// Handle task deletion
function handleDelete() {
    const taskId = taskIdField.value;
    if (taskId && confirm('Are you sure you want to delete this task?')) {
        tasks = tasks.filter(t => t.id !== taskId);
        saveTasks();
        renderAllTasks();
        closeModal();
    }
}

// Generate unique ID
function generateId() {
    return 'task_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

// Drag and Drop functionality
let draggedCard = null;

function setupDragAndDrop() {
    taskLists.forEach(list => {
        list.addEventListener('dragover', handleDragOver);
        list.addEventListener('dragenter', handleDragEnter);
        list.addEventListener('dragleave', handleDragLeave);
        list.addEventListener('drop', handleDrop);
    });
}

function handleDragStart(e) {
    draggedCard = this;
    this.classList.add('dragging');
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', this.dataset.taskId);
}

function handleDragEnd(e) {
    this.classList.remove('dragging');
    draggedCard = null;
    taskLists.forEach(list => list.classList.remove('drag-over'));
}

function handleDragOver(e) {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
}

function handleDragEnter(e) {
    e.preventDefault();
    this.classList.add('drag-over');
}

function handleDragLeave(e) {
    this.classList.remove('drag-over');
}

function handleDrop(e) {
    e.preventDefault();
    this.classList.remove('drag-over');
    
    const taskId = e.dataTransfer.getData('text/plain');
    const newStatus = this.dataset.status;
    
    // Update task status
    const task = tasks.find(t => t.id === taskId);
    if (task && task.status !== newStatus) {
        task.status = newStatus;
        saveTasks();
        renderAllTasks();
    }
}

// Initialize on DOM load
document.addEventListener('DOMContentLoaded', init);
