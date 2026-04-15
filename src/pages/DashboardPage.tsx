import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  DraftingCompass, 
  Search, 
  Filter, 
  Bell, 
  LayoutDashboard, 
  FolderOpen, 
  Users, 
  Settings, 
  Plus, 
  MoreHorizontal, 
  Paperclip, 
  CheckCircle2,
  LogOut,
  AlertCircle,
  Loader2,
  X,
  Trash2,
  Edit2,
  Calendar,
  User as UserIcon
} from 'lucide-react';
import { cn } from '../lib/utils';
import { useAuth } from '../context/AuthContext';
import { getSupabase } from '../lib/supabase';

// --- Types ---

interface Task {
  id: string;
  title: string;
  description: string;
  priority: 'low' | 'medium' | 'high';
  status: 'todo' | 'doing' | 'done';
  date: string;
  assignee: string;
  attachments?: number;
  completed?: boolean;
  progress?: number;
  user_id: string;
}

interface Column {
  id: string;
  title: string;
  tasks: Task[];
}

// --- Sub-components ---

const Button: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'outline' | 'ghost' }> = ({ 
  children, 
  className, 
  variant = 'primary', 
  ...props 
}) => {
  const variants = {
    primary: 'cta-gradient text-white shadow-sleek hover:opacity-90 active:scale-[0.98]',
    secondary: 'bg-surface-container-high text-on-surface hover:bg-surface-container-highest',
    outline: 'border border-outline-variant bg-white hover:bg-surface-container-low text-on-surface',
    ghost: 'hover:bg-surface-container-high text-on-surface-variant',
  };

  return (
    <button 
      className={cn(
        'flex items-center justify-center gap-2 py-2.5 px-5 rounded-lg font-semibold transition-all text-sm',
        variants[variant],
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
};

const StatCard = ({ label, value, trend, trendColor, progress, subtext }: { label: string; value: string; trend?: string; trendColor?: string; progress?: number; subtext?: string }) => (
  <div className="card-sleek p-6">
    <div className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider mb-2">{label}</div>
    <div className="text-2xl font-bold text-on-surface mb-1">{value}</div>
    {trend && <div className={cn("text-xs font-bold", trendColor)}>{trend}</div>}
    {progress !== undefined && (
      <div className="mt-3 w-full bg-surface-container-high h-2 rounded-full overflow-hidden">
        <div className="bg-primary h-full rounded-full" style={{ width: `${progress}%` }} />
      </div>
    )}
    {subtext && <div className="text-xs text-on-surface-variant mt-2">{subtext}</div>}
  </div>
);

const NavItem: React.FC<{ icon: React.ReactNode; label: string; active?: boolean }> = ({ icon, label, active = false }) => (
  <a 
    href="#" 
    className={cn(
      "flex items-center gap-3 px-4 py-3 rounded-lg transition-all text-sm",
      active 
        ? "bg-white/10 text-white opacity-100" 
        : "text-white opacity-70 hover:opacity-100"
    )}
  >
    {icon}
    <span className="font-medium">{label}</span>
  </a>
);

const TaskCard: React.FC<{ 
  task: Task; 
  onEdit: (task: Task) => void; 
  onDelete: (id: string) => void;
  onStatusChange: (id: string, status: Task['status']) => void;
}> = ({ task, onEdit, onDelete, onStatusChange }) => {
  const [showMenu, setShowMenu] = useState(false);
  const statusColors = {
    low: 'bg-emerald-500',
    medium: 'bg-amber-500',
    high: 'bg-blue-500',
  };

  return (
    <motion.div 
      layout
      className="card-sleek p-5 group relative"
    >
      <div className="flex items-start gap-3 mb-3">
        <div className={cn("w-2 h-2 rounded-full mt-1.5 shrink-0", statusColors[task.priority])} />
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <h4 className={cn(
              "text-on-surface font-semibold text-sm leading-tight group-hover:text-primary transition-colors truncate",
              task.completed && "line-through decoration-outline"
            )}>
              {task.title}
            </h4>
            <div className="relative">
              <button 
                onClick={() => setShowMenu(!showMenu)}
                className="text-on-surface-variant hover:bg-surface-container-high rounded-lg p-1 transition-colors"
              >
                <MoreHorizontal size={14} />
              </button>
              
              <AnimatePresence>
                {showMenu && (
                  <>
                    <div className="fixed inset-0 z-10" onClick={() => setShowMenu(false)} />
                    <motion.div 
                      initial={{ opacity: 0, scale: 0.95, y: -10 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95, y: -10 }}
                      className="absolute right-0 mt-1 w-36 bg-white rounded-xl shadow-sleek border border-outline-variant z-20 overflow-hidden"
                    >
                      <button 
                        onClick={() => { onEdit(task); setShowMenu(false); }}
                        className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-on-surface hover:bg-surface-container-low transition-colors"
                      >
                        <Edit2 size={12} /> Edit Task
                      </button>
                      <div className="border-t border-outline-variant" />
                      <div className="px-3 py-1.5 text-[10px] font-bold text-outline uppercase tracking-wider">Move to</div>
                      {(['todo', 'doing', 'done'] as Task['status'][]).map(s => (
                        <button 
                          key={s}
                          disabled={task.status === s}
                          onClick={() => { onStatusChange(task.id, s); setShowMenu(false); }}
                          className={cn(
                            "w-full text-left px-3 py-1.5 text-xs font-medium transition-colors capitalize",
                            task.status === s ? "text-primary bg-primary/5" : "text-on-surface hover:bg-surface-container-low"
                          )}
                        >
                          {s}
                        </button>
                      ))}
                      <div className="border-t border-outline-variant" />
                      <button 
                        onClick={() => { onDelete(task.id); setShowMenu(false); }}
                        className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-error hover:bg-error/5 transition-colors"
                      >
                        <Trash2 size={12} /> Delete Task
                      </button>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>
          </div>
          <p className="text-xs text-on-surface-variant mt-1 line-clamp-2 leading-relaxed">
            {task.description}
          </p>
          <div className="text-[11px] text-on-surface-variant mt-2 flex items-center gap-2">
            <Calendar size={10} />
            <span>{task.completed ? 'Completed' : `Due ${task.date}`}</span>
          </div>
        </div>
      </div>
      
      {task.progress !== undefined && (
        <div className="mt-3">
          <div className="bg-surface-container-high h-1.5 rounded-full overflow-hidden">
            <div className="bg-primary h-full transition-all" style={{ width: `${task.progress}%` }} />
          </div>
        </div>
      )}

      <div className="mt-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          {task.attachments !== undefined && task.attachments > 0 && (
            <div className="flex items-center gap-1">
              <Paperclip size={12} className="text-on-surface-variant" />
              <span className="text-[10px] text-on-surface-variant font-bold">{task.attachments}</span>
            </div>
          )}
          {task.completed && (
            <CheckCircle2 size={14} className="text-emerald-500" />
          )}
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-bold text-on-surface-variant">{task.assignee || 'Unassigned'}</span>
          <div className="w-6 h-6 rounded-full bg-surface-container-highest flex items-center justify-center border border-white shadow-sm overflow-hidden">
            <UserIcon size={12} className="text-on-surface-variant" />
          </div>
        </div>
      </div>
    </motion.div>
  );
};

const TaskModal: React.FC<{ 
  isOpen: boolean; 
  onClose: () => void; 
  onSave: (task: Partial<Task>) => Promise<void>;
  initialTask?: Task | null;
  status?: Task['status'];
}> = ({ isOpen, onClose, onSave, initialTask, status }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<Task['priority']>('medium');
  const [taskStatus, setTaskStatus] = useState<Task['status']>('todo');
  const [date, setDate] = useState('');
  const [assignee, setAssignee] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (initialTask) {
      setTitle(initialTask.title);
      setDescription(initialTask.description);
      setPriority(initialTask.priority);
      setTaskStatus(initialTask.status);
      setDate(initialTask.date);
      setAssignee(initialTask.assignee);
    } else {
      setTitle('');
      setDescription('');
      setPriority('medium');
      setTaskStatus(status || 'todo');
      setDate(new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' }));
      setAssignee('');
    }
  }, [initialTask, isOpen, status]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await onSave({
        title,
        description,
        priority,
        status: taskStatus,
        date,
        assignee,
        completed: taskStatus === 'done'
      });
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="bg-white w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden border border-outline-variant"
      >
        <div className="flex items-center justify-between p-6 border-b border-outline-variant">
          <h3 className="text-xl font-bold text-on-surface">
            {initialTask ? 'Edit Engineering Task' : 'New Engineering Task'}
          </h3>
          <button onClick={onClose} className="p-2 hover:bg-surface-container-high rounded-full transition-colors">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-on-surface-variant uppercase tracking-wider px-0.5">Task Title</label>
            <input 
              required
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="e.g., Refactor Auth Middleware"
              className="w-full px-4 py-2.5 bg-white border border-outline-variant rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-sm"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-on-surface-variant uppercase tracking-wider px-0.5">Description</label>
            <textarea 
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="Technical details and requirements..."
              rows={3}
              className="w-full px-4 py-2.5 bg-white border border-outline-variant rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-sm resize-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-on-surface-variant uppercase tracking-wider px-0.5">Priority</label>
              <select 
                value={priority}
                onChange={e => setPriority(e.target.value as any)}
                className="w-full px-4 py-2.5 bg-white border border-outline-variant rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-sm"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-on-surface-variant uppercase tracking-wider px-0.5">Status</label>
              <select 
                value={taskStatus}
                onChange={e => setTaskStatus(e.target.value as any)}
                className="w-full px-4 py-2.5 bg-white border border-outline-variant rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-sm"
              >
                <option value="todo">Todo</option>
                <option value="doing">Doing</option>
                <option value="done">Done</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-on-surface-variant uppercase tracking-wider px-0.5">Due Date</label>
              <input 
                value={date}
                onChange={e => setDate(e.target.value)}
                placeholder="Oct 24"
                className="w-full px-4 py-2.5 bg-white border border-outline-variant rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-on-surface-variant uppercase tracking-wider px-0.5">Assignee</label>
              <input 
                value={assignee}
                onChange={e => setAssignee(e.target.value)}
                placeholder="Name or Email"
                className="w-full px-4 py-2.5 bg-white border border-outline-variant rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-sm"
              />
            </div>
          </div>

          <div className="pt-4 flex gap-3">
            <Button type="button" variant="outline" onClick={onClose} className="flex-1">Cancel</Button>
            <Button type="submit" disabled={isSaving} className="flex-1">
              {isSaving ? <Loader2 className="animate-spin" size={18} /> : (initialTask ? 'Update Task' : 'Create Task')}
            </Button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

const DashboardPage = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [defaultStatus, setDefaultStatus] = useState<Task['status']>('todo');
  
  const { user, signOut } = useAuth();

  const fetchTasks = useCallback(async () => {
    if (!user) return;
    
    setLoading(true);
    setFetchError(null);
    
    try {
      const supabase = getSupabase();
      const { data, error } = await supabase
        .from('tasks')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setTasks(data || []);
    } catch (err: any) {
      console.error('Error fetching tasks:', err);
      setFetchError(err.message || 'Failed to load tasks');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const handleSaveTask = async (taskData: Partial<Task>) => {
    if (!user) return;
    const supabase = getSupabase();

    try {
      if (editingTask) {
        // UPDATE
        const { error } = await supabase
          .from('tasks')
          .update(taskData)
          .eq('id', editingTask.id)
          .eq('user_id', user.id);
        if (error) throw error;
      } else {
        // INSERT
        const { error } = await supabase
          .from('tasks')
          .insert([{ ...taskData, user_id: user.id }]);
        if (error) throw error;
      }
      await fetchTasks();
    } catch (err: any) {
      console.error('Error saving task:', err);
      alert('Failed to save task: ' + err.message);
      throw err;
    }
  };

  const handleDeleteTask = async (id: string) => {
    if (!user || !confirm('Are you sure you want to delete this task?')) return;
    const supabase = getSupabase();

    try {
      const { error } = await supabase
        .from('tasks')
        .delete()
        .eq('id', id)
        .eq('user_id', user.id);
      if (error) throw error;
      await fetchTasks();
    } catch (err: any) {
      console.error('Error deleting task:', err);
      alert('Failed to delete task: ' + err.message);
    }
  };

  const handleStatusChange = async (id: string, status: Task['status']) => {
    if (!user) return;
    const supabase = getSupabase();

    try {
      const { error } = await supabase
        .from('tasks')
        .update({ status, completed: status === 'done' })
        .eq('id', id)
        .eq('user_id', user.id);
      if (error) throw error;
      await fetchTasks();
    } catch (err: any) {
      console.error('Error updating status:', err);
    }
  };

  const openCreateModal = (status: Task['status'] = 'todo') => {
    setEditingTask(null);
    setDefaultStatus(status);
    setIsModalOpen(true);
  };

  const openEditModal = (task: Task) => {
    setEditingTask(task);
    setIsModalOpen(true);
  };

  const columns: Column[] = [
    {
      id: 'todo',
      title: 'Todo',
      tasks: tasks.filter(t => t.status === 'todo'),
    },
    {
      id: 'doing',
      title: 'Doing',
      tasks: tasks.filter(t => t.status === 'doing'),
    },
    {
      id: 'done',
      title: 'Done',
      tasks: tasks.filter(t => t.status === 'done'),
    },
  ];

  const activeTasksCount = tasks.filter(t => t.status !== 'done').length;
  const completionRate = tasks.length > 0 
    ? Math.round((tasks.filter(t => t.status === 'done').length / tasks.length) * 100) 
    : 0;

  return (
    <div className="flex min-h-screen bg-background">
      <TaskModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSave={handleSaveTask}
        initialTask={editingTask}
        status={defaultStatus}
      />

      {/* Sidebar */}
      <aside className="hidden md:flex flex-col w-[260px] bg-sidebar p-8 fixed h-full text-white">
        <div className="flex items-center gap-3 mb-12">
          <div className="w-8 h-8 bg-linear-to-br from-[#3b82f6] to-[#2563eb] rounded-lg flex items-center justify-center">
            <DraftingCompass className="text-white w-5 h-5" />
          </div>
          <span className="text-xl font-bold tracking-tight">CoreFlow</span>
        </div>

        <nav className="space-y-2 flex-1">
          <NavItem icon={<LayoutDashboard size={18} />} label="Overview" active />
          <NavItem icon={<FolderOpen size={18} />} label="Projects" />
          <NavItem icon={<Users size={18} />} label="Team Members" />
          <NavItem icon={<Paperclip size={18} />} label="Documents" />
          <NavItem icon={<Bell size={18} />} label="Reporting" />
        </nav>

        <div className="mt-auto space-y-2">
          <NavItem icon={<Settings size={18} />} label="Settings" />
          <button 
            onClick={signOut}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all text-sm text-white opacity-70 hover:opacity-100 hover:bg-white/5"
          >
            <LogOut size={18} />
            <span className="font-medium">Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 md:ml-[260px] p-8 flex flex-col">
        {/* Header */}
        <header className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-on-surface">Project Dashboard</h1>
            <p className="text-on-surface-variant text-sm">Welcome back, {user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'Alexander'}.</p>
          </div>

          <div className="flex items-center gap-4">
            <Button className="py-2 px-4" onClick={() => openCreateModal('todo')}>
              <Plus size={18} />
              <span>New Task</span>
            </Button>
            <div className="h-10 w-10 rounded-full overflow-hidden border-2 border-white shadow-sleek cursor-pointer bg-surface-container-highest">
              <img 
                src={user?.user_metadata?.avatar_url || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=64&h=64&q=80"} 
                alt="Profile" 
                referrerPolicy="no-referrer"
              />
            </div>
          </div>
        </header>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <StatCard label="Active Tasks" value={activeTasksCount.toString()} trend="+12% from last week" trendColor="text-emerald-500" />
          <StatCard label="Completion Rate" value={`${completionRate}%`} progress={completionRate} />
          <StatCard label="Hours Tracked" value="164.5h" subtext="Current sprint: 12 days left" />
        </div>

        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-bold text-on-surface">Task Board</h2>
          <div className="flex items-center gap-2">
            <button className="p-2 text-on-surface-variant hover:bg-surface-container-high rounded-lg transition-colors">
              <Filter size={18} />
            </button>
            <button className="p-2 text-on-surface-variant hover:bg-surface-container-high rounded-lg transition-colors">
              <Search size={18} />
            </button>
          </div>
        </div>

        {/* Kanban Board */}
        {loading ? (
          <div className="flex-1 flex flex-col items-center justify-center py-20">
            <Loader2 className="w-10 h-10 text-primary animate-spin mb-4" />
            <p className="text-on-surface-variant font-medium">Loading your workspace...</p>
          </div>
        ) : fetchError ? (
          <div className="flex-1 flex flex-col items-center justify-center py-20 text-center px-4">
            <div className="w-16 h-16 bg-error/10 text-error rounded-full flex items-center justify-center mb-6">
              <AlertCircle size={32} />
            </div>
            <h3 className="text-xl font-bold text-on-surface mb-2">Failed to load tasks</h3>
            <p className="text-on-surface-variant text-sm max-w-md mb-8">
              {fetchError.includes('relation "tasks" does not exist') 
                ? 'The "tasks" table has not been created in your Supabase database yet.' 
                : fetchError}
            </p>
            <Button onClick={fetchTasks} variant="outline">
              Try Again
            </Button>
          </div>
        ) : tasks.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center py-20 text-center px-4">
            <div className="w-16 h-16 bg-surface-container-high text-on-surface-variant rounded-full flex items-center justify-center mb-6">
              <LayoutDashboard size={32} />
            </div>
            <h3 className="text-xl font-bold text-on-surface mb-2">No tasks yet</h3>
            <p className="text-on-surface-variant text-sm max-w-md mb-8">
              Your workspace is empty. Start by creating your first engineering task to track your progress.
            </p>
            <Button onClick={() => openCreateModal('todo')}>
              <Plus size={18} />
              <span>Create First Task</span>
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
            {columns.map(column => (
              <section key={column.id} className="flex flex-col gap-4">
                <div className="flex items-center justify-between px-1 mb-1">
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-bold text-on-surface">{column.title}</h3>
                    <span className="text-xs font-bold text-on-surface-variant/50">{column.tasks.length}</span>
                  </div>
                  <button className="text-on-surface-variant hover:bg-surface-container-high rounded-lg p-1 transition-colors">
                    <MoreHorizontal size={16} />
                  </button>
                </div>

                <div className="space-y-4">
                  {column.tasks.map(task => (
                    <TaskCard 
                      key={task.id} 
                      task={task} 
                      onEdit={openEditModal}
                      onDelete={handleDeleteTask}
                      onStatusChange={handleStatusChange}
                    />
                  ))}
                </div>

                <button 
                  onClick={() => openCreateModal(column.id as Task['status'])}
                  className="mt-1 flex items-center justify-center gap-2 py-3 rounded-xl border border-dashed border-outline-variant hover:border-primary/50 hover:bg-white transition-all group"
                >
                  <Plus className="text-outline-variant group-hover:text-primary w-4 h-4" />
                  <span className="text-sm font-medium text-outline-variant group-hover:text-primary">Add Task</span>
                </button>
              </section>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default DashboardPage;
