import './style.css';
import type {
  AppConfig,
  CourseTask,
  FilterStatus,
  TaskList,
  TaskPriority,
  TaskStatus,
} from './types';
import { filterItems, LocalStorageRepository } from './storage';

// Membaca konfigurasi dari Environment Variables (.env)
const appConfig: AppConfig = {
  appTitle: import.meta.env.VITE_APP_TITLE || 'TaskKuliah Manager',
  appVersion: import.meta.env.VITE_APP_VERSION || '1.0.0',
  appAuthor:
    import.meta.env.VITE_APP_AUTHOR || 'Hafizh Maulana Praditya (1247050081)',
  courseName:
    import.meta.env.VITE_COURSE_NAME || 'Pengembangan Aplikasi Web',
};

// Inisialisasi Generic Storage Repository
const taskRepository = new LocalStorageRepository<CourseTask>(
  'paw_pertemuan6_tasks_v1'
);

// Data awal contoh jika localStorage masih kosong
const defaultTasks: TaskList = [
  {
    id: 'task-1',
    title: 'Tugas Pertemuan 6: Git, npm, TypeScript, dan Vite',
    course: 'Pengembangan Aplikasi Web',
    deadline: '2026-12-05',
    estimatedHours: 3,
    priority: 'Tinggi',
    isCompleted: false,
    status: 'Belum Selesai',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'task-2',
    title: 'Implementasi Redis Pipeline & Dokumentasi Praktikum',
    course: 'Manajemen Basis Data',
    deadline: '2026-12-03',
    estimatedHours: 2,
    priority: 'Sedang',
    isCompleted: true,
    status: 'Selesai',
    createdAt: new Date().toISOString(),
  },
];

let tasks: TaskList = taskRepository.getAll();
if (tasks.length === 0) {
  tasks = defaultTasks;
  taskRepository.saveAll(tasks);
}

let activeFilter: FilterStatus = 'Semua';
let searchQuery: string = '';
let editingTaskId: string | null = null;

// Referensi Elemen DOM
const appTitleEl = document.getElementById('app-title') as HTMLElement;
const courseBadgeEl = document.getElementById('course-badge') as HTMLElement;
const appMetaEl = document.getElementById('app-meta') as HTMLElement;
const appVersionEl = document.getElementById('app-version') as HTMLElement;
const footerTextEl = document.getElementById('footer-text') as HTMLElement;

const statTotalEl = document.getElementById('stat-total') as HTMLElement;
const statPendingEl = document.getElementById('stat-pending') as HTMLElement;
const statCompletedEl = document.getElementById('stat-completed') as HTMLElement;
const statHoursEl = document.getElementById('stat-hours') as HTMLElement;

const formHeadingEl = document.getElementById('form-heading') as HTMLElement;
const taskForm = document.getElementById('task-form') as HTMLFormElement;
const courseInput = document.getElementById('course') as HTMLInputElement;
const titleInput = document.getElementById('title') as HTMLInputElement;
const deadlineInput = document.getElementById('deadline') as HTMLInputElement;
const hoursInput = document.getElementById('estimatedHours') as HTMLInputElement;
const prioritySelect = document.getElementById('priority') as HTMLSelectElement;
const submitBtn = document.getElementById('submit-btn') as HTMLButtonElement;
const cancelEditBtn = document.getElementById(
  'cancel-edit-btn'
) as HTMLButtonElement;

const filterButtonsContainer = document.getElementById(
  'filter-buttons'
) as HTMLElement;
const searchInput = document.getElementById('search-input') as HTMLInputElement;
const taskListEl = document.getElementById('task-list') as HTMLElement;

// Render Header dari Environment Variables
function renderAppConfig(): void {
  appTitleEl.textContent = appConfig.appTitle;
  courseBadgeEl.textContent = `Mata Kuliah: ${appConfig.courseName}`;
  appMetaEl.textContent = `Mahasiswa: ${appConfig.appAuthor}`;
  appVersionEl.textContent = `v${appConfig.appVersion}`;
  footerTextEl.textContent = `${appConfig.appTitle} v${appConfig.appVersion} • ${appConfig.appAuthor}`;
}

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function updateStats(): void {
  const total: number = tasks.length;
  const completed: number = filterItems<CourseTask>(
    tasks,
    (t) => t.isCompleted
  ).length;
  const pending: number = total - completed;
  const totalHours: number = tasks.reduce(
    (sum: number, item: CourseTask) => sum + item.estimatedHours,
    0
  );

  statTotalEl.textContent = String(total);
  statPendingEl.textContent = String(pending);
  statCompletedEl.textContent = String(completed);
  statHoursEl.textContent = `${totalHours} Jam`;
}

function renderTasks(): void {
  updateStats();

  const filteredByStatus: TaskList = filterItems<CourseTask>(
    tasks,
    (task: CourseTask) => {
      if (activeFilter === 'Semua') return true;
      return task.status === activeFilter;
    }
  );

  const keyword: string = searchQuery.trim().toLowerCase();
  const visibleTasks: TaskList = filterItems<CourseTask>(
    filteredByStatus,
    (task: CourseTask) => {
      if (!keyword) return true;
      return (
        task.title.toLowerCase().includes(keyword) ||
        task.course.toLowerCase().includes(keyword)
      );
    }
  );

  if (visibleTasks.length === 0) {
    taskListEl.innerHTML = `
      <div class="empty-state">
        Tidak ada tugas kuliah yang sesuai dengan filter saat ini.
      </div>
    `;
    return;
  }

  taskListEl.innerHTML = visibleTasks
    .map((task: CourseTask) => {
      const statusClass: string = task.isCompleted
        ? 'status-done'
        : 'status-pending';
      const toggleLabel: string = task.isCompleted
        ? 'Batal Selesai'
        : 'Tandai Selesai';

      return `
        <article class="task-item ${task.isCompleted ? 'completed' : ''}">
          <div>
            <div class="task-meta-top">
              <span class="course-tag">${escapeHtml(task.course)}</span>
              <span class="priority-badge priority-${task.priority}">
                Prioritas ${task.priority}
              </span>
              <span class="status-badge ${statusClass}">
                ${task.status}
              </span>
            </div>
            <h3 class="task-title">${escapeHtml(task.title)}</h3>
            <div class="task-details">
              <span>Deadline: <strong>${escapeHtml(task.deadline)}</strong></span>
              <span>Estimasi: <strong>${task.estimatedHours} Jam</strong></span>
            </div>
          </div>

          <div class="task-actions">
            <button
              type="button"
              class="btn-sm btn-toggle"
              data-action="toggle"
              data-id="${task.id}"
            >
              ${toggleLabel}
            </button>
            <button
              type="button"
              class="btn-sm btn-edit"
              data-action="edit"
              data-id="${task.id}"
            >
              Edit
            </button>
            <button
              type="button"
              class="btn-sm btn-delete"
              data-action="delete"
              data-id="${task.id}"
            >
              Hapus
            </button>
          </div>
        </article>
      `;
    })
    .join('');
}

function resetForm(): void {
  editingTaskId = null;
  taskForm.reset();
  hoursInput.value = '2';
  prioritySelect.value = 'Sedang';
  formHeadingEl.textContent = 'Tambah Tugas Kuliah';
  submitBtn.textContent = 'Simpan Tugas';
  cancelEditBtn.classList.add('hidden');
}

function handleFormSubmit(event: SubmitEvent): void {
  event.preventDefault();

  const course: string = courseInput.value.trim();
  const title: string = titleInput.value.trim();
  const deadline: string = deadlineInput.value;
  const estimatedHours: number = parseFloat(hoursInput.value);
  const priority = prioritySelect.value as TaskPriority;

  if (!course || !title || !deadline || Number.isNaN(estimatedHours)) {
    return;
  }

  if (editingTaskId) {
    tasks = tasks.map((task: CourseTask) =>
      task.id === editingTaskId
        ? {
            ...task,
            course,
            title,
            deadline,
            estimatedHours,
            priority,
          }
        : task
    );
  } else {
    const newTask: CourseTask = {
      id: `task-${Date.now()}`,
      title,
      course,
      deadline,
      estimatedHours,
      priority,
      isCompleted: false,
      status: 'Belum Selesai',
      createdAt: new Date().toISOString(),
    };
    tasks = [newTask, ...tasks];
  }

  taskRepository.saveAll(tasks);
  resetForm();
  renderTasks();
}

function startEditTask(id: string): void {
  const target: CourseTask | undefined = tasks.find(
    (item: CourseTask) => item.id === id
  );
  if (!target) return;

  editingTaskId = target.id;
  courseInput.value = target.course;
  titleInput.value = target.title;
  deadlineInput.value = target.deadline;
  hoursInput.value = String(target.estimatedHours);
  prioritySelect.value = target.priority;

  formHeadingEl.textContent = 'Edit Tugas Kuliah';
  submitBtn.textContent = 'Update Tugas';
  cancelEditBtn.classList.remove('hidden');
  courseInput.focus();
}

function toggleTaskStatus(id: string): void {
  tasks = tasks.map((task: CourseTask) => {
    if (task.id !== id) return task;
    const nextCompleted: boolean = !task.isCompleted;
    const nextStatus: TaskStatus = nextCompleted ? 'Selesai' : 'Belum Selesai';
    return {
      ...task,
      isCompleted: nextCompleted,
      status: nextStatus,
    };
  });

  taskRepository.saveAll(tasks);
  renderTasks();
}

function deleteTask(id: string): void {
  const confirmed: boolean = window.confirm(
    'Yakin ingin menghapus tugas kuliah ini?'
  );
  if (!confirmed) return;

  tasks = filterItems<CourseTask>(tasks, (task: CourseTask) => task.id !== id);
  if (editingTaskId === id) {
    resetForm();
  }
  taskRepository.saveAll(tasks);
  renderTasks();
}

// Event Listeners
taskForm.addEventListener('submit', handleFormSubmit);
cancelEditBtn.addEventListener('click', resetForm);

filterButtonsContainer.addEventListener('click', (event: MouseEvent) => {
  const target = event.target as HTMLElement;
  if (!target.classList.contains('filter-btn')) return;

  const selectedFilter = target.dataset.filter as FilterStatus | undefined;
  if (!selectedFilter) return;

  activeFilter = selectedFilter;

  document.querySelectorAll('.filter-btn').forEach((btn: Element) => {
    btn.classList.remove('active');
  });
  target.classList.add('active');
  renderTasks();
});

searchInput.addEventListener('input', () => {
  searchQuery = searchInput.value;
  renderTasks();
});

taskListEl.addEventListener('click', (event: MouseEvent) => {
  const target = event.target as HTMLElement;
  const action: string | undefined = target.dataset.action;
  const id: string | undefined = target.dataset.id;

  if (!action || !id) return;

  if (action === 'toggle') {
    toggleTaskStatus(id);
  } else if (action === 'edit') {
    startEditTask(id);
  } else if (action === 'delete') {
    deleteTask(id);
  }
});

// Jalankan Inisialisasi Awal
renderAppConfig();
renderTasks();