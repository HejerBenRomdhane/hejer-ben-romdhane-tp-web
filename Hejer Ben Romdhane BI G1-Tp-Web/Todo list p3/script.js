(function () {
  'use strict';

  var STORAGE_KEY = 'todo-tasks';

  var form = document.getElementById('taskForm');
  var input = document.getElementById('taskInput');
  var errorMsg = document.getElementById('formError');
  var list = document.getElementById('taskList');
  var emptyMsg = document.getElementById('emptyMsg');
  var count = document.getElementById('count');
  var clearBtn = document.getElementById('clearDone');
  var filterBtns = document.querySelectorAll('.filter');

  var tasks = loadTasks();
  var currentFilter = 'all';
  var editingId = null;

  function loadTasks() {
    try {
      var data = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (Array.isArray(data)) {
        return data.filter(function (t) {
          return t && typeof t.id === 'string' && typeof t.text === 'string';
        }).map(function (t) {
          return { id: t.id, text: t.text, done: Boolean(t.done) };
        });
      }
    } catch (e) {}
    return [];
  }

  function saveTasks() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch (e) {}
  }

  function newId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }

  function showError(message) {
    errorMsg.textContent = message;
    input.classList.toggle('invalid', message !== '');
    input.setAttribute('aria-invalid', message !== '' ? 'true' : 'false');
  }

  function addTask(text) {
    tasks.push({ id: newId(), text: text, done: false });
    saveTasks();
    render();
  }

  function toggleTask(id) {
    tasks.forEach(function (t) {
      if (t.id === id) t.done = !t.done;
    });
    saveTasks();
    render();
  }

  function deleteTask(id) {
    tasks = tasks.filter(function (t) { return t.id !== id; });
    if (editingId === id) editingId = null;
    saveTasks();
    render();
  }

  function updateTask(id, text) {
    tasks.forEach(function (t) {
      if (t.id === id) t.text = text;
    });
    saveTasks();
  }

  function iconSvg(path) {
    return '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="' + path + '" fill="currentColor"/></svg>';
  }

  var ICON_EDIT = 'M3 17.25V21h3.75L17.8 9.94l-3.75-3.75L3 17.25zM20.7 7.04a1 1 0 0 0 0-1.41l-2.34-2.34a1 1 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z';
  var ICON_DELETE = 'M6 19a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z';

  function createItem(task) {
    var li = document.createElement('li');
    li.className = 'task' + (task.done ? ' done' : '');

    var checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = task.done;
    checkbox.id = 'chk-' + task.id;
    checkbox.setAttribute('aria-label', 'Marquer comme terminée : ' + task.text);
    checkbox.addEventListener('change', function () { toggleTask(task.id); });
    li.appendChild(checkbox);

    if (editingId === task.id) {
      var editInput = document.createElement('input');
      editInput.type = 'text';
      editInput.className = 'edit-input';
      editInput.value = task.text;
      editInput.maxLength = 120;
      editInput.setAttribute('aria-label', 'Modifier la tâche');
      var finished = false;

      function finish(save) {
        if (finished) return;
        finished = true;
        var value = editInput.value.trim();
        if (save && value !== '') updateTask(task.id, value);
        editingId = null;
        render();
      }

      editInput.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') { e.preventDefault(); finish(true); }
        if (e.key === 'Escape') { finish(false); }
      });
      editInput.addEventListener('blur', function () { finish(true); });
      li.appendChild(editInput);
    } else {
      var label = document.createElement('label');
      label.className = 'task-text';
      label.setAttribute('for', checkbox.id);
      label.textContent = task.text;
      li.appendChild(label);

      var editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.className = 'icon-btn edit';
      editBtn.setAttribute('aria-label', 'Modifier : ' + task.text);
      editBtn.innerHTML = iconSvg(ICON_EDIT);
      editBtn.addEventListener('click', function () {
        editingId = task.id;
        render();
      });
      li.appendChild(editBtn);
    }

    var delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'icon-btn delete';
    delBtn.setAttribute('aria-label', 'Supprimer : ' + task.text);
    delBtn.innerHTML = iconSvg(ICON_DELETE);
    delBtn.addEventListener('click', function () { deleteTask(task.id); });
    li.appendChild(delBtn);

    return li;
  }

  function remainingText(n) {
    if (n === 0) return 'Aucune tâche restante';
    if (n === 1) return '1 tâche restante';
    return n + ' tâches restantes';
  }

  function render() {
    var visible = tasks.filter(function (t) {
      if (currentFilter === 'active') return !t.done;
      if (currentFilter === 'done') return t.done;
      return true;
    });

    list.textContent = '';
    visible.forEach(function (t) { list.appendChild(createItem(t)); });

    if (visible.length === 0) {
      if (tasks.length === 0) {
        emptyMsg.textContent = 'Aucune tâche pour le moment. Écris la première ci-dessus.';
      } else if (currentFilter === 'active') {
        emptyMsg.textContent = 'Toutes tes tâches sont terminées.';
      } else {
        emptyMsg.textContent = 'Aucune tâche terminée pour le moment.';
      }
    } else {
      emptyMsg.textContent = '';
    }

    var remaining = tasks.filter(function (t) { return !t.done; }).length;
    count.textContent = remainingText(remaining);
    clearBtn.disabled = !tasks.some(function (t) { return t.done; });

    filterBtns.forEach(function (btn) {
      btn.setAttribute('aria-pressed', String(btn.getAttribute('data-filter') === currentFilter));
    });

    if (editingId !== null) {
      var editField = list.querySelector('.edit-input');
      if (editField) {
        editField.focus();
        editField.select();
      }
    }
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var text = input.value.trim();

    if (text === '') {
      showError('Écris une tâche avant de l’ajouter.');
      input.focus();
      return;
    }

    showError('');
    addTask(text);
    input.value = '';
    input.focus();
  });

  input.addEventListener('input', function () {
    if (errorMsg.textContent !== '') showError('');
  });

  filterBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      currentFilter = btn.getAttribute('data-filter');
      editingId = null;
      render();
    });
  });

  clearBtn.addEventListener('click', function () {
    tasks = tasks.filter(function (t) { return !t.done; });
    saveTasks();
    render();
  });

  render();
})();