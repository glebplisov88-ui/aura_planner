const { useState, useEffect, useMemo, useRef, useCallback } = React;

// --- ICONS (lucide UMD -> React) ---
const ICON_ALIASES = {
  CheckCircle2: ['CheckCircle2', 'CircleCheck', 'CircleCheckBig'],
  Edit3: ['Edit3', 'SquarePen', 'PenLine'],
  Filter: ['Filter', 'Funnel'],
  BarChart2: ['BarChart2', 'ChartNoAxesColumn', 'ChartColumn'],
  AlertCircle: ['AlertCircle', 'CircleAlert'],
  CheckSquare: ['CheckSquare', 'SquareCheckBig'],
  Download: ['Download'],
  Upload: ['Upload'],
  LogOut: ['LogOut'],
  Loader2: ['Loader2', 'LoaderCircle'],
  CloudOff: ['CloudOff'],
  Check: ['Check'],
};

function findIconNode(name) {
  const icons = (window.lucide && window.lucide.icons) || {};
  const candidates = ICON_ALIASES[name] || [name];
  for (const c of candidates) if (icons[c]) return icons[c];
  return null;
}

function renderIconChildren(node) {
  if (!node) return [];
  // старый формат: ['svg', attrs, [children]]
  if (node[0] === 'svg' && Array.isArray(node[2])) node = node[2];
  return node.map((item, i) => {
    const [tag, attrs, kids] = item;
    const props = { ...(attrs || {}), key: i };
    return React.createElement(tag, props, Array.isArray(kids) ? renderIconChildren(kids) : undefined);
  });
}

function Icon({ name, className = '', size = 24, ...rest }) {
  return React.createElement(
    'svg',
    {
      xmlns: 'http://www.w3.org/2000/svg', width: size, height: size, viewBox: '0 0 24 24',
      fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round',
      className: 'lucide ' + className, 'aria-hidden': true, ...rest,
    },
    renderIconChildren(findIconNode(name))
  );
}

const mkIcon = (name) => (props) => <Icon name={name} {...props} />;
const [
  Calendar, CheckCircle2, Circle, Clock, Plus, Trash2, Edit3, Tag, Search, Sparkles,
  AlertCircle, ChevronLeft, ChevronRight, Pin, Layers, LayoutGrid, CheckSquare, Zap,
  Filter, Award, BarChart2, ArrowRight, BookOpen, Volume2, VolumeX, Moon, Sun, RotateCcw,
  Download, Upload, LogOut, Loader2, CloudOff, Check,
] = [
  'Calendar', 'CheckCircle2', 'Circle', 'Clock', 'Plus', 'Trash2', 'Edit3', 'Tag', 'Search', 'Sparkles',
  'AlertCircle', 'ChevronLeft', 'ChevronRight', 'Pin', 'Layers', 'LayoutGrid', 'CheckSquare', 'Zap',
  'Filter', 'Award', 'BarChart2', 'ArrowRight', 'BookOpen', 'Volume2', 'VolumeX', 'Moon', 'Sun', 'RotateCcw',
  'Download', 'Upload', 'LogOut', 'Loader2', 'CloudOff', 'Check',
].map(mkIcon);

// --- API ---
async function api(url, options = {}) {
  const res = await fetch(url, {
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (res.status === 401) {
    window.location.href = '/login';
    throw new Error('unauthorized');
  }
  if (!res.ok) throw new Error('HTTP ' + res.status);
  return res.json();
}

// --- INITIAL DUMMY DATA ---
const INITIAL_TASKS = [
  {
    id: 't-1',
    title: 'Подготовить отчет по проекту',
    category: 'Работа',
    priority: 'high',
    completed: false,
    date: getOffsetDateStr(0), // Сегодня
    type: 'weekly',
    notes: 'Включить метрики конверсии и UX за прошлый месяц'
  },
  {
    id: 't-2',
    title: 'Тренировка в зале (Leg day)',
    category: 'Здоровье',
    priority: 'medium',
    completed: true,
    completedAt: getOffsetDateStr(0),
    date: getOffsetDateStr(0),
    type: 'weekly',
    notes: ''
  },
  {
    id: 't-3',
    title: 'Изучить материалы по React Server Components',
    category: 'Учеба',
    priority: 'medium',
    completed: false,
    date: getOffsetDateStr(1), // Завтра
    type: 'weekly',
    notes: ''
  },
  {
    id: 't-4',
    title: 'Провести ревизию подписок и сервисов',
    category: 'Финансы',
    priority: 'low',
    completed: false,
    date: getOffsetDateStr(3),
    type: 'weekly',
    notes: ''
  },
  {
    id: 't-m1',
    title: 'Обновить портфолио и кейсы на сайте',
    category: 'Проекты',
    priority: 'high',
    completed: false,
    monthCategory: 'В процессе',
    type: 'monthly',
    notes: 'Добавить 3 последних проекта с скриншотами'
  },
  {
    id: 't-m2',
    title: 'Пройти чекап здоровья (стоматолог, кровь)',
    category: 'Здоровье',
    priority: 'high',
    completed: false,
    monthCategory: 'Запланировано',
    type: 'monthly',
    notes: 'Записаться в клинику до 20 числа'
  },
  {
    id: 't-m3',
    title: 'Прочитать книгу "Атомные привычки"',
    category: 'Учеба',
    priority: 'low',
    completed: false,
    monthCategory: 'Идеи & Бэклог',
    type: 'monthly',
    notes: ''
  },
  {
    id: 't-m4',
    title: 'Генеральная уборка и сортировка гардероба',
    category: 'Личное',
    priority: 'medium',
    completed: false,
    monthCategory: 'Идеи & Бэклог',
    type: 'monthly',
    notes: ''
  }
];

const INITIAL_NOTES = [
  {
    id: 'n-1',
    title: 'Идеи для нового стартапа',
    content: '1. Сервис автоматического суммаризирования звонков на ИИ\n2. Трекер привычек с голосовым вводом\n3. Визуальный планировщик дня',
    category: 'Проекты',
    pinned: true,
    color: 'from-purple-900/40 to-indigo-900/40 border-purple-500/30',
    updatedAt: new Date().toISOString()
  },
  {
    id: 'n-2',
    title: 'Список книг к прочтению 2026',
    content: '• Дизайн привычек — Б.Дж. Фогг\n• Проектирование прибыльных продуктов — Марти Каган\n• Чистый код — Роберт Мартин',
    category: 'Учеба',
    pinned: false,
    color: 'from-blue-900/40 to-cyan-900/40 border-blue-500/30',
    updatedAt: new Date(Date.now() - 86400000).toISOString()
  }
];

const CATEGORIES = ['Все', 'Работа', 'Учеба', 'Личное', 'Здоровье', 'Проекты', 'Финансы'];
const PRIORITIES = [
  { id: 'low', label: 'Низкий', color: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' },
  { id: 'medium', label: 'Средний', color: 'bg-amber-500/20 text-amber-300 border-amber-500/30' },
  { id: 'high', label: 'Высокий', color: 'bg-rose-500/20 text-rose-300 border-rose-500/30' }
];

const MONTH_COLUMNS = ['Идеи & Бэклог', 'Запланировано', 'В процессе', 'Завершено'];

// Local YYYY-MM-DD (toISOString даёт UTC и сдвигает день в часовых поясах вроде Тюмени)
function toDateStr(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function getOffsetDateStr(offsetDays = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return toDateStr(d);
}

function pluralDays(n) {
  const a = Math.abs(n) % 100, b = a % 10;
  if (a > 10 && a < 20) return 'дней';
  if (b > 1 && b < 5) return 'дня';
  if (b === 1) return 'день';
  return 'дней';
}

function formatUpdated(value) {
  if (!value) return '';
  const d = new Date(value);
  if (isNaN(d.getTime())) return value; // старый текстовый формат
  const time = d.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
  const ds = toDateStr(d);
  if (ds === getOffsetDateStr(0)) return `Сегодня, ${time}`;
  if (ds === getOffsetDateStr(-1)) return `Вчера, ${time}`;
  return d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' });
}

// Format date nicely
function formatDateRu(dateStr) {
  const options = { day: 'numeric', month: 'short' };
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('ru-RU', options);
}

function App() {
  // State (хранится на сервере, см. /api/data)
  const [tasks, setTasks] = useState([]);
  const [notes, setNotes] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [saveStatus, setSaveStatus] = useState('idle'); // idle | saving | saved | error

  const [activeTab, setActiveTab] = useState('weekly'); // 'weekly', 'monthly', 'notes', 'stats'
  const [selectedCategory, setSelectedCategory] = useState('Все');
  const [searchQuery, setSearchQuery] = useState('');
  const [soundEnabled, setSoundEnabled] = useState(() => {
    try { return localStorage.getItem('aura_sound') !== '0'; } catch (e) { return true; }
  });
  const [currentWeekOffset, setCurrentWeekOffset] = useState(0);

  // Modal / Form States
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [isNoteModalOpen, setIsNoteModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [editingNote, setEditingNote] = useState(null);
  const [confettiActive, setConfettiActive] = useState(false);

  // New Task Form State
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskCategory, setNewTaskCategory] = useState('Работа');
  const [newTaskPriority, setNewTaskPriority] = useState('medium');
  const [newTaskDate, setNewTaskDate] = useState(getOffsetDateStr(0));
  const [newTaskType, setNewTaskType] = useState('weekly');
  const [newTaskMonthCat, setNewTaskMonthCat] = useState('Идеи & Бэклог');
  const [newTaskNotes, setNewTaskNotes] = useState('');

  // New Note Form State
  const [newNoteTitle, setNewNoteTitle] = useState('');
  const [newNoteContent, setNewNoteContent] = useState('');
  const [newNoteCategory, setNewNoteCategory] = useState('Личное');

  // --- Загрузка и автосохранение на сервер ---
  const latest = useRef({ tasks: [], notes: [] });
  latest.current = { tasks, notes };
  const pendingRef = useRef(false);
  const skipNextSave = useRef(true);
  const fileInputRef = useRef(null);

  const loadData = useCallback(() => {
    setLoadError('');
    api('/api/data')
      .then((data) => {
        const hasData = Array.isArray(data.tasks) && Array.isArray(data.notes);
        skipNextSave.current = hasData; // на пустом сервере сразу сохраним стартовые данные
        setTasks(hasData ? data.tasks : INITIAL_TASKS);
        setNotes(hasData ? data.notes : INITIAL_NOTES);
        setLoaded(true);
      })
      .catch((err) => {
        if (err.message !== 'unauthorized') setLoadError('Не удалось загрузить данные: ' + err.message);
      });
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  const saveNow = useCallback((keepalive = false) => {
    pendingRef.current = false;
    return api('/api/data', { method: 'PUT', body: JSON.stringify(latest.current), keepalive })
      .then(() => setSaveStatus(pendingRef.current ? 'saving' : 'saved'))
      .catch(() => setSaveStatus('error'));
  }, []);

  useEffect(() => {
    if (!loaded) return;
    if (skipNextSave.current) { skipNextSave.current = false; return; }
    pendingRef.current = true;
    setSaveStatus('saving');
    const timer = setTimeout(() => saveNow(), 500);
    return () => clearTimeout(timer);
  }, [tasks, notes, loaded, saveNow]);

  // Не теряем несохранённое при закрытии/сворачивании вкладки
  useEffect(() => {
    const flush = () => { if (pendingRef.current) saveNow(true); };
    const onVis = () => { if (document.visibilityState === 'hidden') flush(); };
    window.addEventListener('pagehide', flush);
    document.addEventListener('visibilitychange', onVis);
    return () => {
      window.removeEventListener('pagehide', flush);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [saveNow]);

  useEffect(() => {
    try { localStorage.setItem('aura_sound', soundEnabled ? '1' : '0'); } catch (e) {}
  }, [soundEnabled]);

  // Esc закрывает модальные окна
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') { setIsTaskModalOpen(false); setEditingTask(null); setIsNoteModalOpen(false); setEditingNote(null); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Импорт резервной копии (JSON)
  const handleImport = (e) => {
    const file = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(reader.result);
        if (!Array.isArray(data.tasks) || !Array.isArray(data.notes)) throw new Error('bad format');
        if (!window.confirm(`Заменить текущие данные резервной копией? (${data.tasks.length} задач, ${data.notes.length} заметок)`)) return;
        setTasks(data.tasks);
        setNotes(data.notes);
      } catch (err) {
        alert('Не удалось прочитать файл: нужен JSON, скачанный кнопкой «Экспорт».');
      }
    };
    reader.readAsText(file);
  };

  // Audio effect simulator (Web Audio API)
  const playCompletionSound = () => {
    if (!soundEnabled) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!window.__auraCtx) window.__auraCtx = new AC();
      const ctx = window.__auraCtx;
      if (ctx.state === 'suspended') ctx.resume();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(523.25, ctx.currentTime); // C5
      osc.frequency.exponentialRampToValueAtTime(659.25, ctx.currentTime + 0.1); // E5
      osc.frequency.exponentialRampToValueAtTime(783.99, ctx.currentTime + 0.2); // G5
      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.35);
    } catch (e) {
      console.log('Audio not supported or blocked');
    }
  };

  const triggerConfetti = () => {
    setConfettiActive(true);
    setTimeout(() => setConfettiActive(false), 2500);
  };

  // Task Handlers
  const toggleTaskCompletion = (taskId) => {
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;
    const nextState = !task.completed;
    if (nextState) {
      playCompletionSound();
      triggerConfetti();
    }
    setTasks(prev => prev.map(t => {
      if (t.id !== taskId) return t;
      const updated = { ...t, completed: nextState, completedAt: nextState ? getOffsetDateStr(0) : null };
      if (t.type === 'monthly') {
        if (nextState) updated.monthCategory = 'Завершено';
        else if (t.monthCategory === 'Завершено') updated.monthCategory = 'В процессе';
      }
      return updated;
    }));
  };

  const deleteTask = (taskId) => {
    const task = tasks.find(t => t.id === taskId);
    if (!window.confirm(`Удалить задачу «${task ? task.title : ''}»?`)) return;
    setTasks(prev => prev.filter(t => t.id !== taskId));
  };

  const saveTask = (e) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;

    if (editingTask) {
      setTasks(prev => prev.map(t => t.id === editingTask.id ? {
        ...t,
        title: newTaskTitle,
        category: newTaskCategory,
        priority: newTaskPriority,
        date: newTaskDate,
        type: newTaskType,
        monthCategory: newTaskMonthCat,
        notes: newTaskNotes,
        ...(newTaskType === 'monthly' ? { completed: newTaskMonthCat === 'Завершено' } : {})
      } : t));
    } else {
      const newTask = {
        id: 't-' + Date.now(),
        title: newTaskTitle,
        category: newTaskCategory,
        priority: newTaskPriority,
        completed: newTaskType === 'monthly' && newTaskMonthCat === 'Завершено',
        date: newTaskDate,
        type: newTaskType,
        monthCategory: newTaskMonthCat,
        notes: newTaskNotes
      };
      setTasks(prev => [newTask, ...prev]);
    }

    closeTaskModal();
  };

  const openTaskModalForEdit = (task) => {
    setEditingTask(task);
    setNewTaskTitle(task.title);
    setNewTaskCategory(task.category);
    setNewTaskPriority(task.priority);
    setNewTaskDate(task.date || getOffsetDateStr(0));
    setNewTaskType(task.type || 'weekly');
    setNewTaskMonthCat(task.monthCategory || 'Идеи & Бэклог');
    setNewTaskNotes(task.notes || '');
    setIsTaskModalOpen(true);
  };

  const openTaskModalForNew = (defaultDate = getOffsetDateStr(0), type = 'weekly', monthCat = 'Идеи & Бэклог') => {
    setEditingTask(null);
    setNewTaskTitle('');
    setNewTaskCategory('Работа');
    setNewTaskPriority('medium');
    setNewTaskDate(defaultDate);
    setNewTaskType(type);
    setNewTaskMonthCat(monthCat);
    setNewTaskNotes('');
    setIsTaskModalOpen(true);
  };

  const closeTaskModal = () => {
    setIsTaskModalOpen(false);
    setEditingTask(null);
  };

  // Move Task from Monthly to Specific Day in Weekly
  const moveMonthlyToWeekly = (taskId, targetDate) => {
    setTasks(prev => prev.map(t => (
      t.id === taskId
        ? { ...t, type: 'weekly', date: targetDate, completed: false, completedAt: null }
        : t
    )));
  };

  // Move Task within Monthly Columns
  const moveTaskMonthCategory = (taskId, newCategory) => {
    const task = tasks.find(t => t.id === taskId);
    const isCompleted = newCategory === 'Завершено';
    if (task && isCompleted && !task.completed) {
      playCompletionSound();
      triggerConfetti();
    }
    setTasks(prev => prev.map(t => (
      t.id === taskId
        ? { ...t, monthCategory: newCategory, completed: isCompleted, completedAt: isCompleted ? (t.completedAt || getOffsetDateStr(0)) : null }
        : t
    )));
  };

  // Note Handlers
  const saveNote = (e) => {
    e.preventDefault();
    if (!newNoteTitle.trim()) return;

    if (editingNote) {
      setNotes(prev => prev.map(n => n.id === editingNote.id ? {
        ...n,
        title: newNoteTitle,
        content: newNoteContent,
        category: newNoteCategory,
        updatedAt: new Date().toISOString()
      } : n));
    } else {
      const colors = [
        'from-purple-900/40 to-indigo-900/40 border-purple-500/30',
        'from-blue-900/40 to-cyan-900/40 border-blue-500/30',
        'from-emerald-900/40 to-teal-900/40 border-emerald-500/30',
        'from-amber-900/40 to-orange-900/40 border-amber-500/30',
        'from-pink-900/40 to-rose-900/40 border-pink-500/30'
      ];
      const randomColor = colors[Math.floor(Math.random() * colors.length)];
      const newNote = {
        id: 'n-' + Date.now(),
        title: newNoteTitle,
        content: newNoteContent,
        category: newNoteCategory,
        pinned: false,
        color: randomColor,
        updatedAt: new Date().toISOString()
      };
      setNotes(prev => [newNote, ...prev]);
    }
    closeNoteModal();
  };

  const togglePinNote = (noteId) => {
    setNotes(prev => prev.map(n => n.id === noteId ? { ...n, pinned: !n.pinned } : n));
  };

  const deleteNote = (noteId) => {
    const note = notes.find(n => n.id === noteId);
    if (!window.confirm(`Удалить заметку «${note ? note.title : ''}»?`)) return;
    setNotes(prev => prev.filter(n => n.id !== noteId));
  };

  const openNoteModalForNew = () => {
    setEditingNote(null);
    setNewNoteTitle('');
    setNewNoteContent('');
    setNewNoteCategory('Личное');
    setIsNoteModalOpen(true);
  };

  const openNoteModalForEdit = (note) => {
    setEditingNote(note);
    setNewNoteTitle(note.title);
    setNewNoteContent(note.content);
    setNewNoteCategory(note.category);
    setIsNoteModalOpen(true);
  };

  const closeNoteModal = () => {
    setIsNoteModalOpen(false);
    setEditingNote(null);
  };

  // Helper for generating week days dynamically
  const currentWeekDays = useMemo(() => {
    const today = new Date();
    const currentDayOfWeek = today.getDay(); // 0 is Sun, 1 is Mon
    const distanceToMon = currentDayOfWeek === 0 ? -6 : 1 - currentDayOfWeek;

    const monday = new Date(today);
    monday.setDate(today.getDate() + distanceToMon + (currentWeekOffset * 7));

    const days = [];
    const names = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];

    for (let i = 0; i < 7; i++) {
      const dayDate = new Date(monday);
      dayDate.setDate(monday.getDate() + i);
      const dateStr = toDateStr(dayDate);
      const isToday = dateStr === getOffsetDateStr(0);

      days.push({
        name: names[i],
        dateStr,
        dayNum: dayDate.getDate(),
        monthName: dayDate.toLocaleDateString('ru-RU', { month: 'short' }),
        isToday
      });
    }
    return days;
  }, [currentWeekOffset]);

  // Statistics Computations
  const stats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    const percent = total > 0 ? Math.round((completed / total) * 100) : 0;

    const weeklyTotal = tasks.filter(t => t.type === 'weekly').length;
    const weeklyCompleted = tasks.filter(t => t.type === 'weekly' && t.completed).length;

    const monthlyTotal = tasks.filter(t => t.type === 'monthly').length;
    const monthlyCompleted = tasks.filter(t => t.type === 'monthly' && t.completed).length;

    // Серия: сколько дней подряд (до сегодня включительно, либо до вчера) есть выполненные задачи
    const doneDays = new Set(tasks.filter(t => t.completed && t.completedAt).map(t => t.completedAt));
    let streak = 0;
    const cursor = new Date();
    if (!doneDays.has(toDateStr(cursor))) cursor.setDate(cursor.getDate() - 1);
    while (doneDays.has(toDateStr(cursor))) {
      streak++;
      cursor.setDate(cursor.getDate() - 1);
    }

    return { total, completed, percent, weeklyTotal, weeklyCompleted, monthlyTotal, monthlyCompleted, streak };
  }, [tasks]);

  // Filtered lists
  const filteredTasks = useMemo(() => {
    return tasks.filter(task => {
      const matchesCategory = selectedCategory === 'Все' || task.category === selectedCategory;
      const matchesSearch = searchQuery === '' || 
        task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (task.notes && task.notes.toLowerCase().includes(searchQuery.toLowerCase()));
      return matchesCategory && matchesSearch;
    });
  }, [tasks, selectedCategory, searchQuery]);

  const filteredNotes = useMemo(() => {
    return notes.filter(note => {
      const matchesCategory = selectedCategory === 'Все' || note.category === selectedCategory;
      const matchesSearch = searchQuery === '' || 
        note.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        note.content.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    }).sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0));
  }, [notes, selectedCategory, searchQuery]);

  if (!loaded) {
    return (
      <div className="min-h-screen bg-[#0f111a] text-slate-300 flex items-center justify-center p-4">
        {loadError ? (
          <div className="text-center space-y-3">
            <p className="text-sm text-rose-300">{loadError}</p>
            <button onClick={loadData} className="px-4 py-2 rounded-xl text-xs font-medium bg-indigo-600 hover:bg-indigo-500 text-white">
              Повторить
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-2 text-sm text-slate-400">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Загрузка…</span>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0f111a] text-slate-100 font-sans selection:bg-indigo-500 selection:text-white relative overflow-x-hidden">
      
      {/* Background ambient lighting blur effects */}
      <div className="fixed top-[-10%] left-[-10%] w-[500px] h-[500px] bg-purple-600/15 rounded-full blur-[140px] pointer-events-none" />
      <div className="fixed bottom-[-10%] right-[-10%] w-[600px] h-[600px] bg-indigo-600/15 rounded-full blur-[160px] pointer-events-none" />
      <div className="fixed top-[40%] right-[20%] w-[350px] h-[350px] bg-blue-600/10 rounded-full blur-[120px] pointer-events-none" />

      {/* Confetti celebration popup */}
      {confettiActive && (
        <div className="fixed inset-0 pointer-events-none z-50 flex items-center justify-center">
          <div className="animate-bounce text-6xl">🎉✨🏆</div>
        </div>
      )}

      {/* Header Bar */}
      <header className="sticky top-0 z-30 backdrop-blur-xl bg-[#0f111a]/80 border-b border-slate-800/80 px-4 lg:px-8 py-3 transition-all">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          
          {/* Logo & Brand */}
          <div className="flex items-center gap-3 w-full md:w-auto justify-between">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-indigo-500 via-purple-500 to-pink-500 p-0.5 shadow-lg shadow-indigo-500/20">
                <div className="h-full w-full bg-[#0f111a] rounded-[10px] flex items-center justify-center">
                  <Sparkles className="h-5 w-5 text-indigo-400" />
                </div>
              </div>
              <div>
                <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white via-slate-200 to-slate-400 tracking-tight">
                  AuraPlan <span className="text-xs px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 font-normal border border-indigo-500/30">2026 Pro</span>
                </h1>
                <p className="text-xs text-slate-400 hidden sm:block">Продуктивный разум & Еженедельный бэклог</p>
              </div>
            </div>

            {/* Quick action mobile toggle sound */}
            <button 
              onClick={() => setSoundEnabled(!soundEnabled)}
              className="md:hidden p-2 rounded-lg bg-slate-800/50 text-slate-400 hover:text-white"
              title={soundEnabled ? "Звук включен" : "Звук выключен"}
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4 text-slate-500" />}
            </button>
          </div>

          {/* Search Bar */}
          <div className="relative w-full md:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Поиск задач, заметок..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-900/80 border border-slate-700/60 rounded-xl pl-9 pr-4 py-2 text-sm text-slate-200 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all shadow-inner"
            />
            {searchQuery && (
              <button 
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-white"
              >
                ✕
              </button>
            )}
          </div>

          {/* Controls & Quick Add Button */}
          <div className="flex items-center gap-3 w-full md:w-auto justify-end">
            <div className="hidden lg:flex items-center text-[11px] text-slate-500 min-w-[96px]">
              {saveStatus === 'saving' && (<span className="flex items-center gap-1"><Loader2 className="w-3 h-3 animate-spin" />Сохранение…</span>)}
              {saveStatus === 'saved' && (<span className="flex items-center gap-1 text-emerald-400"><Check className="w-3 h-3" />Сохранено</span>)}
              {saveStatus === 'error' && (
                <button onClick={() => saveNow()} className="flex items-center gap-1 text-rose-400 hover:text-rose-300" title="Нажмите, чтобы повторить">
                  <CloudOff className="w-3 h-3" />Ошибка — повторить
                </button>
              )}
            </div>

            <a
              href="/api/export"
              className="hidden md:flex p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-white hover:border-slate-700 transition-all"
              title="Экспорт резервной копии (JSON)"
            >
              <Download className="w-4 h-4" />
            </a>
            <button
              onClick={() => fileInputRef.current && fileInputRef.current.click()}
              className="hidden md:flex p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-white hover:border-slate-700 transition-all"
              title="Импорт из резервной копии"
            >
              <Upload className="w-4 h-4" />
            </button>
            <input ref={fileInputRef} type="file" accept="application/json,.json" className="hidden" onChange={handleImport} />
            {window.APP_CONFIG && window.APP_CONFIG.authEnabled && (
              <a
                href="/logout"
                className="hidden md:flex p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-white hover:border-slate-700 transition-all"
                title="Выйти"
              >
                <LogOut className="w-4 h-4" />
              </a>
            )}

            <button 
              onClick={() => setSoundEnabled(!soundEnabled)}
              className="hidden md:flex p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-white hover:border-slate-700 transition-all"
              title={soundEnabled ? "Звуковой отклик включен" : "Звук отключен"}
            >
              {soundEnabled ? <Volume2 className="w-4 h-4 text-indigo-400" /> : <VolumeX className="w-4 h-4 text-slate-500" />}
            </button>

            <button
              onClick={() => openTaskModalForNew()}
              className="flex-1 md:flex-initial flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white text-sm font-medium px-4 py-2.5 rounded-xl shadow-lg shadow-indigo-500/25 transition-all hover:scale-[1.02] active:scale-[0.98]"
            >
              <Plus className="w-4 h-4" />
              <span>Новая задача</span>
            </button>

            <button
              onClick={openNoteModalForNew}
              className="flex-1 md:flex-initial flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-sm font-medium px-4 py-2.5 rounded-xl transition-all"
            >
              <BookOpen className="w-4 h-4 text-purple-400" />
              <span>Заметка</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Layout Container */}
      <main className="max-w-7xl mx-auto px-4 lg:px-8 py-6 space-y-6">
        
        {/* Navigation Tabs & Filter Bar */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-slate-900/50 p-2 rounded-2xl border border-slate-800/80 backdrop-blur-md">
          
          {/* Main View Tabs */}
          <div className="flex items-center gap-1 overflow-x-auto pb-1 lg:pb-0 scrollbar-none">
            <button
              onClick={() => setActiveTab('weekly')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all whitespace-nowrap ${
                activeTab === 'weekly'
                  ? 'bg-gradient-to-r from-indigo-600 to-indigo-700 text-white shadow-md shadow-indigo-600/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
              }`}
            >
              <Calendar className="w-4 h-4" />
              <span>Недельный планер</span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-slate-900/40 text-slate-300">
                {tasks.filter(t => t.type === 'weekly' && !t.completed).length}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('monthly')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all whitespace-nowrap ${
                activeTab === 'monthly'
                  ? 'bg-gradient-to-r from-indigo-600 to-indigo-700 text-white shadow-md shadow-indigo-600/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
              }`}
            >
              <LayoutGrid className="w-4 h-4" />
              <span>Мастер-бэклог на месяц</span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-slate-900/40 text-slate-300">
                {tasks.filter(t => t.type === 'monthly' && !t.completed).length}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('notes')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all whitespace-nowrap ${
                activeTab === 'notes'
                  ? 'bg-gradient-to-r from-indigo-600 to-indigo-700 text-white shadow-md shadow-indigo-600/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
              }`}
            >
              <BookOpen className="w-4 h-4" />
              <span>Быстрые заметки</span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-slate-900/40 text-slate-300">
                {notes.length}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('stats')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all whitespace-nowrap ${
                activeTab === 'stats'
                  ? 'bg-gradient-to-r from-indigo-600 to-indigo-700 text-white shadow-md shadow-indigo-600/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
              }`}
            >
              <BarChart2 className="w-4 h-4" />
              <span>Дашборд & Статистика</span>
            </button>
          </div>

          {/* Category Filter Dropdown / Tags */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 lg:pb-0 scrollbar-none border-t lg:border-t-0 border-slate-800 pt-2 lg:pt-0">
            <Filter className="w-3.5 h-3.5 text-slate-500 ml-2 hidden lg:block" />
            {CATEGORIES.map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap ${
                  selectedCategory === cat
                    ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/40'
                    : 'text-slate-400 hover:text-slate-200 bg-slate-800/40 border border-transparent'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Dynamic Progress Overview Widget */}
        <div className="bg-gradient-to-r from-indigo-950/40 via-purple-950/20 to-slate-900/60 p-4 rounded-2xl border border-indigo-900/30 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4 w-full md:w-auto">
            <div className="relative flex items-center justify-center">
              <svg className="w-14 h-14">
                <circle cx="28" cy="28" r="24" stroke="currentColor" strokeWidth="4" className="text-slate-800" fill="transparent" />
                <circle 
                  cx="28" cy="28" r="24" stroke="currentColor" strokeWidth="4" 
                  className="text-indigo-500 transition-all duration-700" 
                  fill="transparent" 
                  strokeDasharray={150} 
                  strokeDashoffset={150 - (150 * stats.percent) / 100}
                  strokeLinecap="round"
                />
              </svg>
              <span className="absolute text-xs font-bold text-slate-200">{stats.percent}%</span>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
                <span>Прогресс выполнения задач</span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-normal">
                  {stats.streak > 0 ? `🔥 Серия: ${stats.streak} ${pluralDays(stats.streak)}` : 'Серия: выполните задачу сегодня'}
                </span>
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                Выполнено <span className="text-indigo-300 font-medium">{stats.completed}</span> из <span className="text-slate-200">{stats.total}</span> доступных задач
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto justify-end">
            <div className="text-right hidden sm:block">
              <div className="text-xs text-slate-400">Задачи недели</div>
              <div className="text-sm font-semibold text-indigo-300">{stats.weeklyCompleted} / {stats.weeklyTotal}</div>
            </div>
            <div className="h-8 w-[1px] bg-slate-800 hidden sm:block" />
            <div className="text-right hidden sm:block">
              <div className="text-xs text-slate-400">Месячный бэклог</div>
              <div className="text-sm font-semibold text-purple-300">{stats.monthlyCompleted} / {stats.monthlyTotal}</div>
            </div>
          </div>
        </div>

        {/* TAB 1: WEEKLY PLANNER VIEW */}
        {activeTab === 'weekly' && (
          <div className="space-y-4">
            
            {/* Week Controls Navigation */}
            <div className="flex items-center justify-between bg-slate-900/60 p-3 rounded-xl border border-slate-800">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setCurrentWeekOffset(prev => prev - 1)}
                  className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-all"
                  title="Предыдущая неделя"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setCurrentWeekOffset(0)}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-300 transition-all flex items-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Текущая неделя</span>
                </button>
                <button
                  onClick={() => setCurrentWeekOffset(prev => prev + 1)}
                  className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-all"
                  title="Следующая неделя"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              <div className="text-sm font-medium text-slate-300">
                {currentWeekDays[0].dayNum} {currentWeekDays[0].monthName} — {currentWeekDays[6].dayNum} {currentWeekDays[6].monthName}
              </div>
            </div>

            {/* 7-Day Grid Layout */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-7 gap-3">
              {currentWeekDays.map((day) => {
                const dayTasks = filteredTasks.filter(t => t.type === 'weekly' && t.date === day.dateStr);

                return (
                  <div
                    key={day.dateStr}
                    className={`bg-slate-900/60 rounded-2xl border p-3 flex flex-col justify-between min-h-[320px] transition-all ${
                      day.isToday
                        ? 'border-indigo-500/50 bg-indigo-950/20 ring-1 ring-indigo-500/20 shadow-lg shadow-indigo-950/40'
                        : 'border-slate-800/80 hover:border-slate-700'
                    }`}
                  >
                    {/* Day Column Header */}
                    <div>
                      <div className="flex items-center justify-between mb-3 border-b border-slate-800/80 pb-2">
                        <div className="flex items-center gap-2">
                          <span className={`text-xs font-bold px-2 py-0.5 rounded-md ${
                            day.isToday ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-400'
                          }`}>
                            {day.name}
                          </span>
                          <span className="text-sm font-semibold text-slate-200">
                            {day.dayNum} {day.monthName}
                          </span>
                        </div>
                        <button
                          onClick={() => openTaskModalForNew(day.dateStr, 'weekly')}
                          className="p-1 rounded-md text-slate-400 hover:text-indigo-400 hover:bg-slate-800 transition-all"
                          title="Добавить задачу на этот день"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>

                      {/* Day Tasks List */}
                      <div className="space-y-2">
                        {dayTasks.length === 0 ? (
                          <div className="text-center py-8 text-xs text-slate-600 border border-dashed border-slate-800/60 rounded-xl">
                            Нет задач
                          </div>
                        ) : (
                          dayTasks.map((task) => (
                            <div
                              key={task.id}
                              className={`group relative p-2.5 rounded-xl border text-xs transition-all ${
                                task.completed
                                  ? 'bg-slate-950/40 border-slate-800/50 text-slate-500 line-through'
                                  : 'bg-slate-800/60 border-slate-700/60 hover:border-indigo-500/40 text-slate-200 shadow-sm'
                              }`}
                            >
                              <div className="flex items-start gap-2">
                                <button
                                  onClick={() => toggleTaskCompletion(task.id)}
                                  className="mt-0.5 text-slate-400 hover:text-indigo-400 transition-colors"
                                >
                                  {task.completed ? (
                                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                                  ) : (
                                    <Circle className="w-4 h-4" />
                                  )}
                                </button>
                                <div className="flex-1 min-w-0">
                                  <p className="font-medium leading-snug break-words">
                                    {task.title}
                                  </p>
                                  
                                  {task.notes && (
                                    <p className="text-[11px] text-slate-400 mt-1 line-clamp-2 italic">
                                      {task.notes}
                                    </p>
                                  )}

                                  {/* Task Badges */}
                                  <div className="flex items-center gap-1.5 mt-2 flex-wrap">
                                    <span className="px-1.5 py-0.5 rounded text-[10px] bg-slate-900 text-slate-400 border border-slate-700/40">
                                      {task.category}
                                    </span>
                                    {task.priority && (
                                      <span className={`px-1.5 py-0.5 rounded text-[10px] border ${
                                        PRIORITIES.find(p => p.id === task.priority)?.color
                                      }`}>
                                        {PRIORITIES.find(p => p.id === task.priority)?.label}
                                      </span>
                                    )}
                                  </div>
                                </div>
                              </div>

                              {/* Task Action overlay on hover */}
                              <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1 bg-slate-900/90 p-1 rounded-lg border border-slate-700 shadow-md">
                                <button
                                  onClick={() => openTaskModalForEdit(task)}
                                  className="text-slate-400 hover:text-indigo-400 p-0.5"
                                  title="Редактировать"
                                >
                                  <Edit3 className="w-3 h-3" />
                                </button>
                                <button
                                  onClick={() => deleteTask(task.id)}
                                  className="text-slate-400 hover:text-rose-400 p-0.5"
                                  title="Удалить"
                                >
                                  <Trash2 className="w-3 h-3" />
                                </button>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </div>

                    {/* Quick Add Day Button Footer */}
                    <button
                      onClick={() => openTaskModalForNew(day.dateStr, 'weekly')}
                      className="w-full mt-3 py-1.5 border border-dashed border-slate-800 hover:border-slate-700 hover:bg-slate-800/40 text-slate-400 text-xs rounded-xl flex items-center justify-center gap-1 transition-all"
                    >
                      <Plus className="w-3 h-3" />
                      <span>Добавить</span>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 2: MONTHLY MASTER BACKLOG MATRIX */}
        {activeTab === 'monthly' && (
          <div className="space-y-4">
            <div className="bg-gradient-to-r from-purple-950/30 to-indigo-950/30 p-4 rounded-2xl border border-purple-900/30 flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
                  <LayoutGrid className="w-5 h-5 text-purple-400" />
                  <span>Мастер-бэклог незавершенных дел на месяц</span>
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Распределяйте задачи по этапам или перетаскивайте их напрямую в дни текущей недели.
                </p>
              </div>

              <button
                onClick={() => openTaskModalForNew(getOffsetDateStr(0), 'monthly', 'Идеи & Бэклог')}
                className="flex items-center gap-2 bg-purple-600 hover:bg-purple-500 text-white text-xs font-medium px-3.5 py-2 rounded-xl shadow-md transition-all"
              >
                <Plus className="w-4 h-4" />
                <span>В бэклог</span>
              </button>
            </div>

            {/* Kanban / Matrix View of Monthly Backlog */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {MONTH_COLUMNS.map((colName) => {
                const columnTasks = filteredTasks.filter(t => t.type === 'monthly' && (t.monthCategory || 'Идеи & Бэклог') === colName);

                return (
                  <div 
                    key={colName}
                    className="bg-slate-900/60 rounded-2xl border border-slate-800 p-4 flex flex-col justify-between min-h-[450px]"
                  >
                    <div>
                      {/* Column Header */}
                      <div className="flex items-center justify-between mb-4 border-b border-slate-800 pb-2">
                        <div className="flex items-center gap-2">
                          <span className="w-2.5 h-2.5 rounded-full bg-indigo-500" />
                          <h3 className="text-sm font-semibold text-slate-200">{colName}</h3>
                        </div>
                        <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-slate-800 text-slate-400">
                          {columnTasks.length}
                        </span>
                      </div>

                      {/* Tasks List in Column */}
                      <div className="space-y-3">
                        {columnTasks.length === 0 ? (
                          <div className="text-center py-12 text-xs text-slate-600 border border-dashed border-slate-800/80 rounded-xl">
                            В этой колонке нет задач
                          </div>
                        ) : (
                          columnTasks.map((task) => (
                            <div
                              key={task.id}
                              className={`group p-3 rounded-xl border text-xs transition-all space-y-2 relative ${
                                task.completed 
                                  ? 'bg-slate-950/40 border-slate-800/60 text-slate-500 line-through' 
                                  : 'bg-slate-800/80 border-slate-700/80 hover:border-purple-500/50 text-slate-200 shadow-md'
                              }`}
                            >
                              <div className="flex items-start justify-between gap-2">
                                <h4 className="font-semibold leading-snug">{task.title}</h4>
                                <div className="flex items-center gap-1">
                                  <button
                                    onClick={() => openTaskModalForEdit(task)}
                                    className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-indigo-400 p-1"
                                    title="Изменить"
                                  >
                                    <Edit3 className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    onClick={() => deleteTask(task.id)}
                                    className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-rose-400 p-1"
                                    title="Удалить"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </div>

                              {task.notes && (
                                <p className="text-[11px] text-slate-400 line-clamp-2">{task.notes}</p>
                              )}

                              <div className="flex items-center justify-between pt-1 border-t border-slate-700/40">
                                <div className="flex items-center gap-1.5">
                                  <span className="px-2 py-0.5 rounded text-[10px] bg-slate-900 text-slate-300 border border-slate-700">
                                    {task.category}
                                  </span>
                                  {task.priority && (
                                    <span className={`px-1.5 py-0.5 rounded text-[10px] border ${
                                      PRIORITIES.find(p => p.id === task.priority)?.color
                                    }`}>
                                      {PRIORITIES.find(p => p.id === task.priority)?.label}
                                    </span>
                                  )}
                                </div>

                                {/* Quick Move Selector */}
                                <select
                                  value={task.monthCategory || colName}
                                  onChange={(e) => moveTaskMonthCategory(task.id, e.target.value)}
                                  className="bg-slate-900 border border-slate-700 text-[10px] text-slate-300 rounded px-1 py-0.5 focus:outline-none"
                                >
                                  {MONTH_COLUMNS.map(m => (
                                    <option key={m} value={m}>{m}</option>
                                  ))}
                                </select>
                              </div>

                              {/* Transfer to Weekly Action */}
                              <div className="pt-2">
                                <button
                                  onClick={() => moveMonthlyToWeekly(task.id, getOffsetDateStr(0))}
                                  className="w-full py-1 rounded-lg bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-[11px] font-medium flex items-center justify-center gap-1 transition-all"
                                >
                                  <span>Отправить на сегодня</span>
                                  <ArrowRight className="w-3 h-3" />
                                </button>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </div>

                    <button
                      onClick={() => openTaskModalForNew(getOffsetDateStr(0), 'monthly', colName)}
                      className="w-full mt-4 py-2 border border-dashed border-slate-800 hover:border-slate-700 text-slate-400 text-xs rounded-xl flex items-center justify-center gap-1 transition-all"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Добавить в {colName}</span>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 3: NOTES & STICKY CARDS VIEW */}
        {activeTab === 'notes' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-indigo-400" />
                <span>Быстрые идеи и Заметки</span>
              </h2>

              <button
                onClick={openNoteModalForNew}
                className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium px-3.5 py-2 rounded-xl shadow-md transition-all"
              >
                <Plus className="w-4 h-4" />
                <span>Создать заметку</span>
              </button>
            </div>

            {filteredNotes.length === 0 ? (
              <div className="bg-slate-900/40 rounded-2xl border border-slate-800/80 p-12 text-center">
                <BookOpen className="w-10 h-10 text-slate-600 mx-auto mb-3" />
                <h3 className="text-sm font-semibold text-slate-400">Заметок пока нет</h3>
                <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                  Записывайте мысли, идеи или списки дел, чтобы ничего не забыть.
                </p>
                <button
                  onClick={openNoteModalForNew}
                  className="mt-4 bg-indigo-600 text-white text-xs font-medium px-4 py-2 rounded-xl"
                >
                  Создать первую заметку
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredNotes.map((note) => (
                  <div
                    key={note.id}
                    className={`bg-gradient-to-br ${
                      note.color || 'from-slate-900 to-slate-900/90 border-slate-800'
                    } p-5 rounded-2xl border backdrop-blur-md flex flex-col justify-between relative group hover:scale-[1.01] transition-all shadow-lg`}
                  >
                    <div>
                      {/* Note Header & Pin */}
                      <div className="flex items-start justify-between gap-3 mb-2">
                        <h3 className="font-bold text-slate-100 text-sm leading-snug">{note.title}</h3>
                        <button
                          onClick={() => togglePinNote(note.id)}
                          className={`p-1.5 rounded-lg transition-colors ${
                            note.pinned ? 'bg-amber-500/20 text-amber-300' : 'text-slate-500 hover:text-slate-300'
                          }`}
                          title={note.pinned ? "Открепить" : "Закрепить наверх"}
                        >
                          <Pin className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* Content */}
                      <p className="text-xs text-slate-300 whitespace-pre-wrap leading-relaxed mb-4">
                        {note.content}
                      </p>
                    </div>

                    {/* Footer / Meta */}
                    <div className="flex items-center justify-between pt-3 border-t border-slate-700/30 text-[11px] text-slate-400">
                      <span className="px-2 py-0.5 rounded bg-slate-900/60 border border-slate-700/50">
                        {note.category}
                      </span>
                      
                      <div className="flex items-center gap-2">
                        <span>{formatUpdated(note.updatedAt)}</span>
                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={() => openNoteModalForEdit(note)}
                            className="p-1 hover:text-indigo-300"
                            title="Редактировать"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => deleteNote(note.id)}
                            className="p-1 hover:text-rose-400"
                            title="Удалить"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 4: DASHBOARD & STATS VIEW */}
        {activeTab === 'stats' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-slate-900/60 p-5 rounded-2xl border border-slate-800">
                <div className="flex items-center justify-between text-slate-400 text-xs mb-2">
                  <span>Общий процент завершения</span>
                  <Award className="w-4 h-4 text-amber-400" />
                </div>
                <div className="text-2xl font-bold text-slate-100">{stats.percent}%</div>
                <div className="w-full bg-slate-800 h-2 rounded-full mt-3 overflow-hidden">
                  <div className="bg-gradient-to-r from-indigo-500 to-emerald-400 h-full transition-all duration-500" style={{ width: `${stats.percent}%` }} />
                </div>
              </div>

              <div className="bg-slate-900/60 p-5 rounded-2xl border border-slate-800">
                <div className="flex items-center justify-between text-slate-400 text-xs mb-2">
                  <span>Недельные задачи</span>
                  <Calendar className="w-4 h-4 text-indigo-400" />
                </div>
                <div className="text-2xl font-bold text-slate-100">{stats.weeklyCompleted} / {stats.weeklyTotal}</div>
                <p className="text-xs text-slate-500 mt-2">Выполнено на этой неделе</p>
              </div>

              <div className="bg-slate-900/60 p-5 rounded-2xl border border-slate-800">
                <div className="flex items-center justify-between text-slate-400 text-xs mb-2">
                  <span>Задачи месяца (Бэклог)</span>
                  <Layers className="w-4 h-4 text-purple-400" />
                </div>
                <div className="text-2xl font-bold text-slate-100">{stats.monthlyCompleted} / {stats.monthlyTotal}</div>
                <p className="text-xs text-slate-500 mt-2">Долгосрочные цели</p>
              </div>
            </div>

            {/* Category breakdown */}
            <div className="bg-slate-900/60 p-6 rounded-2xl border border-slate-800">
              <h3 className="text-sm font-bold text-slate-200 mb-4">Распределение задач по категориям</h3>
              <div className="space-y-3">
                {CATEGORIES.filter(c => c !== 'Все').map(cat => {
                  const count = tasks.filter(t => t.category === cat).length;
                  const completedCount = tasks.filter(t => t.category === cat && t.completed).length;
                  const catPercent = count > 0 ? Math.round((completedCount / count) * 100) : 0;

                  return (
                    <div key={cat} className="space-y-1">
                      <div className="flex justify-between text-xs text-slate-300">
                        <span>{cat} ({count})</span>
                        <span className="text-slate-400">{catPercent}% ({completedCount}/{count})</span>
                      </div>
                      <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                        <div 
                          className="bg-indigo-500 h-full transition-all duration-300"
                          style={{ width: `${catPercent}%` }} 
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

      </main>

      {/* MODAL 1: ADD / EDIT TASK MODAL */}
      {isTaskModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fadeIn">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg p-6 space-y-4 shadow-2xl relative">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-slate-100">
                {editingTask ? 'Редактировать задачу' : 'Новая задача'}
              </h3>
              <button onClick={closeTaskModal} className="text-slate-400 hover:text-white">✕</button>
            </div>

            <form onSubmit={saveTask} className="space-y-4">
              <div>
                <label className="block text-xs text-slate-400 mb-1">Название задачи</label>
                <input
                  type="text"
                  required
                  placeholder="Например: Сделать презентацию..."
                  value={newTaskTitle}
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Категория</label>
                  <select
                    value={newTaskCategory}
                    onChange={(e) => setNewTaskCategory(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none"
                  >
                    {CATEGORIES.filter(c => c !== 'Все').map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs text-slate-400 mb-1">Приоритет</label>
                  <select
                    value={newTaskPriority}
                    onChange={(e) => setNewTaskPriority(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none"
                  >
                    {PRIORITIES.map(p => (
                      <option key={p.id} value={p.id}>{p.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Тип планирования</label>
                  <select
                    value={newTaskType}
                    onChange={(e) => setNewTaskType(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none"
                  >
                    <option value="weekly">На эту неделю (По дням)</option>
                    <option value="monthly">Месячный бэклог</option>
                  </select>
                </div>

                {newTaskType === 'weekly' ? (
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Дата исполнения</label>
                    <input
                      type="date"
                      value={newTaskDate}
                      onChange={(e) => setNewTaskDate(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none"
                    />
                  </div>
                ) : (
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Колонка бэклога</label>
                    <select
                      value={newTaskMonthCat}
                      onChange={(e) => setNewTaskMonthCat(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none"
                    >
                      {MONTH_COLUMNS.map(m => (
                        <option key={m} value={m}>{m}</option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">Подробное описание или заметка</label>
                <textarea
                  rows={3}
                  placeholder="Дополнительные детали задачи..."
                  value={newTaskNotes}
                  onChange={(e) => setNewTaskNotes(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-slate-200 focus:outline-none resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={closeTaskModal}
                  className="px-4 py-2 rounded-xl text-xs text-slate-400 hover:text-slate-200"
                >
                  Отмена
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-xs font-medium bg-indigo-600 hover:bg-indigo-500 text-white shadow-md shadow-indigo-600/30"
                >
                  Сохранить
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: ADD / EDIT NOTE MODAL */}
      {isNoteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fadeIn">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg p-6 space-y-4 shadow-2xl relative">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-slate-100">
                {editingNote ? 'Редактировать заметку' : 'Новая заметка'}
              </h3>
              <button onClick={closeNoteModal} className="text-slate-400 hover:text-white">✕</button>
            </div>

            <form onSubmit={saveNote} className="space-y-4">
              <div>
                <label className="block text-xs text-slate-400 mb-1">Заголовок</label>
                <input
                  type="text"
                  required
                  placeholder="Название заметки..."
                  value={newNoteTitle}
                  onChange={(e) => setNewNoteTitle(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">Категория</label>
                <select
                  value={newNoteCategory}
                  onChange={(e) => setNewNoteCategory(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none"
                >
                  {CATEGORIES.filter(c => c !== 'Все').map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">Текст заметки</label>
                <textarea
                  rows={6}
                  required
                  placeholder="Содержание заметки, мысли, списки..."
                  value={newNoteContent}
                  onChange={(e) => setNewNoteContent(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-slate-200 focus:outline-none resize-none leading-relaxed"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={closeNoteModal}
                  className="px-4 py-2 rounded-xl text-xs text-slate-400 hover:text-slate-200"
                >
                  Отмена
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-xs font-medium bg-purple-600 hover:bg-purple-500 text-white shadow-md shadow-purple-600/30"
                >
                  Сохранить заметку
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
