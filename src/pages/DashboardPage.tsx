import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'motion/react';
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
  Loader2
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

const TaskCard: React.FC<{ task: Task }> = ({ task }) => {
  const statusColors = {
    low: 'bg-emerald-500',
    medium: 'bg-amber-500',
    high: 'bg-blue-500',
  };

  return (
    <motion.div 
      layout
      className="card-sleek p-5 group cursor-grab active:cursor-grabbing"
    >
      <div className="flex items-center gap-3 mb-3">
        <div className={cn("w-2 h-2 rounded-full", statusColors[task.priority])} />
        <div className="flex-1">
          <h4 className={cn(
            "text-on-surface font-semibold text-sm leading-tight group-hover:text-primary transition-colors",
            task.completed && "line-through decoration-outline"
          )}>
            {task.title}
          </h4>
          <div className="text-[11px] text-on-surface-variant mt-0.5">
            Assigned to {task.id === '6' ? 'You' : 'Team Member'} &bull; {task.completed ? 'Completed' : `Due ${task.date}`}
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
          {task.attachments !== undefined && (
            <div className="flex items-center gap-1">
              <Paperclip size={12} className="text-on-surface-variant" />
              <span className="text-[10px] text-on-surface-variant font-bold">{task.attachments}</span>
            </div>
          )}
          {task.completed && (
            <CheckCircle2 size={14} className="text-emerald-500" />
          )}
        </div>
        <img 
          src={task.assignee} 
          className="w-6 h-6 rounded-full object-cover border border-white shadow-sm" 
          alt="Assignee"
          referrerPolicy="no-referrer"
        />
      </div>
    </motion.div>
  );
};

const DashboardPage = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);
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
            <Button className="py-2 px-4">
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
            <Button>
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
                    <TaskCard key={task.id} task={task} />
                  ))}
                </div>

                <button className="mt-1 flex items-center justify-center gap-2 py-3 rounded-xl border border-dashed border-outline-variant hover:border-primary/50 hover:bg-white transition-all group">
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
