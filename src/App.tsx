import { useEffect, useState, useMemo } from "react";
import { 
  Plus, Trash2, CheckCircle2, Circle, 
  Search,  Edit3, Save,  RotateCcw,
  Flame, Star, Minus, 
} from "lucide-react";

const CATEGORIES = {
  Work: { color: "bg-blue-500", light: "bg-blue-50", text: "text-blue-600" },
  Personal: { color: "bg-purple-500", light: "bg-purple-50", text: "text-purple-600" },
  Urgent: { color: "bg-rose-500", light: "bg-rose-50", text: "text-rose-600" },
  Shopping: { color: "bg-amber-500", light: "bg-amber-50", text: "text-amber-600" },
};

const PRIORITIES = {
  High: { icon: <Flame className="w-3 h-3" />, color: "text-orange-500", bg: "bg-orange-50", rank: 3 },
  Medium: { icon: <Star className="w-3 h-3" />, color: "text-blue-500", bg: "bg-blue-50", rank: 2 },
  Low: { icon: <Minus className="w-3 h-3" />, color: "text-slate-400", bg: "bg-slate-50", rank: 1 },
};

type CategoryName = keyof typeof CATEGORIES;
type PriorityName = keyof typeof PRIORITIES;

interface Task {
  id: number;
  text: string;
  completed: boolean;
  category: CategoryName;
  priority: PriorityName;
  dueDate?: string;
  createdAt: string;
}

export default function App() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [input, setInput] = useState("");
  const [category, setCategory] = useState<CategoryName>("Work");
  const [priority, setPriority] = useState<PriorityName>("Medium");
  const [dueDate, setDueDate] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [filter, setFilter] = useState<"all" | "active" | "completed">("all");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editText, setEditText] = useState("");

  useEffect(() => {
    const saved = localStorage.getItem("pro_tasks_v3");
    if (saved) setTasks(JSON.parse(saved));
  }, []);

  useEffect(() => {
    localStorage.setItem("pro_tasks_v3", JSON.stringify(tasks));
  }, [tasks]);

  const addTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    const newTask: Task = {
      id: Date.now(),
      text: input,
      completed: false,
      category,
      priority,
      dueDate: dueDate || undefined,
      createdAt: new Date().toLocaleDateString(),
    };
    setTasks([newTask, ...tasks]);
    setInput(""); setDueDate("");
  };

  const saveEdit = (id: number) => {
    setTasks(tasks.map(t => t.id === id ? { ...t, text: editText } : t));
    setEditingId(null);
  };

  const toggleTask = (id: number) => {
    setTasks(tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const deleteTask = (id: number) => setTasks(tasks.filter(t => t.id !== id));
  const clearCompleted = () => setTasks(tasks.filter(t => !t.completed));

  const filteredTasks = useMemo(() => {
    return tasks
      .filter(t => {
        const matchesSearch = t.text.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesFilter = filter === "all" ? true : filter === "active" ? !t.completed : t.completed;
        return matchesSearch && matchesFilter;
      })
      // Sort by Priority Rank (High to Low), then by completion status
      .sort((a, b) => PRIORITIES[b.priority].rank - PRIORITIES[a.priority].rank);
  }, [tasks, searchQuery, filter]);

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 p-4 lg:p-12 font-sans selection:bg-indigo-100">
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10">
        
        {/* SIDEBAR */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white rounded-[2.5rem] p-8 shadow-2xl shadow-slate-200/50 border border-white">
            <h2 className="text-2xl font-black mb-8 tracking-tight flex items-center gap-2">
               <Plus className="w-6 h-6 text-indigo-600" /> Draft Task
            </h2>
            
            <form onSubmit={addTask} className="space-y-6">
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 ml-1">Task Title</label>
                <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Finish API integration..." className="w-full p-4 bg-slate-50 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500 transition-all font-medium" />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 ml-1">Priority Level</label>
                <div className="flex gap-2">
                  {(Object.keys(PRIORITIES) as PriorityName[]).map(p => (
                    <button key={p} type="button" onClick={() => setPriority(p)} className={`flex-1 py-3 rounded-xl flex flex-col items-center justify-center gap-1 transition-all border-2 ${priority === p ? "border-indigo-600 bg-indigo-50 text-indigo-700" : "border-slate-50 bg-slate-50 text-slate-400 hover:border-slate-200"}`}>
                      {PRIORITIES[p].icon}
                      <span className="text-[10px] font-bold uppercase">{p}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 ml-1">Category & Date</label>
                <div className="grid grid-cols-2 gap-3">
                    <select value={category} onChange={(e) => setCategory(e.target.value as CategoryName)} className="p-3 bg-slate-50 rounded-xl outline-none border-none text-xs font-bold text-slate-600 cursor-pointer">
                        {Object.keys(CATEGORIES).map(cat => <option key={cat} value={cat}>{cat}</option>)}
                    </select>
                    <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className="p-3 bg-slate-50 rounded-xl outline-none border-none text-[10px] font-bold text-slate-600" />
                </div>
              </div>

              <button className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-indigo-700 shadow-xl shadow-indigo-100 transition-all active:scale-95">
                Commit Task
              </button>
            </form>
          </div>

          <button onClick={clearCompleted} className="w-full flex items-center justify-center gap-2 py-4 text-slate-400 font-bold text-xs uppercase tracking-widest hover:text-rose-500 transition-colors">
            <RotateCcw className="w-3 h-3" /> Purge Completed
          </button>
        </div>

        {/* LIST AREA */}
        <div className="lg:col-span-8 space-y-8">
          <div className="flex flex-col md:flex-row gap-4 justify-between items-end">
             <div className="w-full md:w-2/3">
                <h1 className="text-4xl font-black tracking-tighter mb-4 italic">Workspace</h1>
                <div className="relative group">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300 group-focus-within:text-indigo-500 transition-colors" />
                    <input value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Filter by keyword..." className="w-full pl-12 pr-4 py-4 bg-white rounded-2xl shadow-sm outline-none border border-transparent focus:border-indigo-100" />
                </div>
             </div>
             <div className="flex bg-white p-1.5 rounded-2xl shadow-sm border border-white h-fit">
                {(["all", "active", "completed"] as const).map(f => (
                  <button key={f} onClick={() => setFilter(f)} className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all ${filter === f ? "bg-indigo-600 text-white shadow-lg shadow-indigo-200" : "text-slate-400 hover:text-slate-600"}`}>
                    {f}
                  </button>
                ))}
             </div>
          </div>

          <div className="space-y-4">
            {filteredTasks.map(task => (
              <div key={task.id} className={`group bg-white p-6 rounded-[2.5rem] shadow-sm border border-white flex items-center gap-6 transition-all hover:shadow-2xl hover:-translate-y-1 ${task.completed ? "opacity-50 grayscale" : ""}`}>
                <button onClick={() => toggleTask(task.id)} className="shrink-0 transition-transform active:scale-90">
                  {task.completed ? <CheckCircle2 className="w-9 h-9 text-indigo-500 fill-indigo-50" /> : <Circle className="w-9 h-9 text-slate-100 hover:text-indigo-400 transition-colors" />}
                </button>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-2">
                     <span className={`px-2 py-0.5 rounded-md text-[9px] font-black uppercase tracking-widest ${CATEGORIES[task.category].light} ${CATEGORIES[task.category].text}`}>
                      {task.category}
                    </span>
                    <span className={`flex items-center gap-1 px-2 py-0.5 rounded-md text-[9px] font-black uppercase tracking-widest ${PRIORITIES[task.priority].bg} ${PRIORITIES[task.priority].color}`}>
                        {PRIORITIES[task.priority].icon} {task.priority}
                    </span>
                  </div>

                  {editingId === task.id ? (
                    <input autoFocus value={editText} onChange={(e) => setEditText(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && saveEdit(task.id)} className="w-full bg-slate-50 border-b-2 border-indigo-500 outline-none font-bold text-xl py-1 px-2 rounded-t-lg" />
                  ) : (
                    <h3 className={`text-xl font-bold leading-none truncate ${task.completed ? "line-through text-slate-300" : "text-slate-800"}`}>
                      {task.text}
                    </h3>
                  )}
                </div>

                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-all duration-300 translate-x-4 group-hover:translate-x-0">
                  <button onClick={() => editingId === task.id ? saveEdit(task.id) : setEditingId(task.id)} className="p-3 text-slate-300 hover:text-indigo-500 hover:bg-indigo-50 rounded-2xl transition-colors">
                    {editingId === task.id ? <Save className="w-5 h-5"/> : <Edit3 className="w-5 h-5" />}
                  </button>
                  <button onClick={() => deleteTask(task.id)} className="p-3 text-slate-300 hover:text-rose-500 hover:bg-rose-50 rounded-2xl transition-colors"><Trash2 className="w-5 h-5" /></button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}