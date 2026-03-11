import { useEffect, useState } from 'react';
import { useAuth } from '../../Context/AuthContext'; 
import { useNavigate } from 'react-router-dom';
import { fetchWithAutoRefresh } from '../../Utils/FetchWithAuth'; 


import { 
  Home, 
  BookPlus, 
  FileText, 
  Sun, 
  Moon, 
  User,
  LayoutDashboard, 
  X,
  Clock,
  CheckCircle,
  AlertCircle,
  Calendar,
  ChevronRight,
  MoreHorizontal,
  ShieldAlert
} from 'lucide-react';

const AdminDashBoard = () => {
  const API_URL = import.meta.env.VITE_API_URL;
  const navigate = useNavigate();
  const { user } = useAuth(); 

  // --- State Management ---
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [loading, setLoading] = useState(true);
  
  // Data State
  const [pendingTasks, setPendingTasks] = useState([]);
  const [completedTasks, setCompletedTasks] = useState([]);
  
  // UI State
  const [viewMode, setViewMode] = useState('pending'); // 'pending' or 'history'
  const [selectedTask, setSelectedTask] = useState(null); 

  // --- Effects ---
  useEffect(() => {
    fetchTasks();
  }, []);

  const toggleTheme = () => setIsDarkMode(!isDarkMode);

  // --- API Fetch ---
  const fetchTasks = async () => {
    setLoading(true);
    try {
      const response = await fetchWithAutoRefresh(`${API_URL}/api/admin/handleIssue/taskBySupAdmin`, 'GET', 'application/json', null);
      
      if (!response?.success) {
        console.error("Failed to fetch tasks");
        return;
      }

      const formatTask = (item) => ({
        id: item._id,
        title: item.title || item.taskType || "Untitled Task", 
        type: item.taskType, 
        description: item.description || "No description provided.",
        // 🟢 ADDED: Parse createdAt. Fallback to "Just now" for older tasks without timestamps
        assignedDate: item.createdAt ? new Date(item.createdAt).toLocaleDateString() : "Just now", 
        deadline: item.deadline ? new Date(item.deadline).toLocaleDateString() : "No Deadline",
        deadlineRaw: item.deadline, 
        status: item.status,
        assignedBy: item.assignedBy?.username || "Unknown Admin",
        assignedByEmail: item.assignedBy?.email,
        priority: item.priority || "Normal" 
      });

      const pData = (response.data?.pdtData || []).map(formatTask);
      const cData = (response.data?.ctData || []).map(formatTask);

      setPendingTasks(pData);
      setCompletedTasks(cData);

    } catch (error) {
      console.error("Error fetching tasks:", error);
    } finally {
      setLoading(false);
    }
  };

  // --- Helper: Check if Overdue ---
  const isOverdue = (dateString) => {
    if (!dateString) return false;
    const deadlineDate = new Date(dateString);
    const today = new Date();
    today.setHours(0,0,0,0);
    return deadlineDate < today;
  };

  // --- Navigation Handlers ---
  const handleAddSubject = () => navigate('/Admin/adSubject');
  const handleAddPyq = () => navigate('/uploadData');
  const handleProfile = () => navigate('/Profile');

  const handleReports = () => navigate('/Admin/reports');

  // --- Task Action Handlers ---
  const handleSubmitCompleteTask = (taskId) => async () => {
    try {
      const response = await fetchWithAutoRefresh(
        `${API_URL}/api/admin/handleIssue/completeTask/${taskId}`,
        'PUT',
        'application/json',
        null
      );
      
      if(response.success) {
        alert("Task marked as completed!");
        setSelectedTask(null); // Close modal
        fetchTasks(); // Refresh list
      } else {
        alert("Failed to complete task. Please try again.");
      }
    } catch (error) {
      console.error("Error submitting complete task:", error);
    }
  };

  return (
    <div className={`min-h-screen font-sans transition-colors duration-300 ${isDarkMode ? 'bg-[#0f172a] text-gray-100' : 'bg-gray-50 text-gray-800'}`}>
      
      {/* ================= NAVBAR ================= */}
      <nav className={`px-6 py-4 shadow-sm z-30 relative ${isDarkMode ? 'bg-[#1e293b] border-b border-gray-800' : 'bg-white border-b border-gray-200'}`}>
        <div className="container mx-auto flex justify-between items-center">
          
          <div className="flex items-center gap-3 font-bold text-xl tracking-tight">
            <div className="bg-blue-600 p-2 rounded-lg">
               <LayoutDashboard className="w-5 h-5 text-white" />
            </div>
            <span>AdminPanel</span>
          </div>

          <div className="hidden md:flex items-center gap-2">
            <NavItem icon={<Home size={18} />} label="Home" isDarkMode={isDarkMode} active={true} />
            <NavItem action={handleAddSubject} icon={<BookPlus size={18} />} label="Add Subject" isDarkMode={isDarkMode} />
            <NavItem action={handleAddPyq} icon={<FileText size={18} />} label="Upload Resource" isDarkMode={isDarkMode} />
            <NavItem action={handleReports} icon={<ShieldAlert size={18} />} label="Reports" isDarkMode={isDarkMode} />

          </div>

          <div className="flex items-center gap-5">
            <button onClick={toggleTheme} className={`p-2.5 rounded-full transition-all ${isDarkMode ? 'bg-gray-800 hover:bg-gray-700 text-yellow-400' : 'bg-gray-100 hover:bg-gray-200 text-gray-600'}`}>
              {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>

            <div onClick={handleProfile} className={`w-10 h-10 rounded-full flex items-center justify-center cursor-pointer ring-2 ring-offset-2 transition-all hover:scale-105 ${isDarkMode ? 'ring-blue-500 bg-gray-700 ring-offset-[#1e293b]' : 'ring-blue-600 bg-gray-200 ring-offset-white'}`}>
              {user?.profilePic ? (
                <img className="w-full h-full rounded-full object-cover" src={user.profilePic} alt="Profile" />
              ) : (
                <User size={20} className={isDarkMode ? 'text-gray-300' : 'text-gray-600'} />
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* ================= MAIN CONTENT ================= */}
      <main className="container mx-auto p-4 md:p-8 max-w-7xl relative">
        
        {/* Header & Toggle */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight mb-2">Task Board</h1>
            <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Manage and track your operational tasks</p>
          </div>
          
          <div className={`flex p-1 rounded-xl shadow-sm border ${isDarkMode ? 'bg-[#1e293b] border-gray-700' : 'bg-gray-100 border-gray-200'}`}>
            <button 
              onClick={() => setViewMode('pending')}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-bold transition-all ${viewMode === 'pending' ? 'bg-white text-blue-600 shadow-sm dark:bg-blue-600 dark:text-white' : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'}`}
            >
              <Clock size={16} /> Pending ({pendingTasks.length})
            </button>
            <button 
              onClick={() => setViewMode('history')}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-bold transition-all ${viewMode === 'history' ? 'bg-white text-green-600 shadow-sm dark:bg-green-600 dark:text-white' : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'}`}
            >
              <CheckCircle size={16} /> History ({completedTasks.length})
            </button>
          </div>
        </div>

        {loading ? (
           <div className="flex flex-col items-center justify-center py-32 space-y-4">
              <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
              <p className="text-gray-500 font-medium">Loading tasks...</p>
           </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {(viewMode === 'pending' ? pendingTasks : completedTasks).map((task) => {
              
              const overdue = isOverdue(task.deadlineRaw);
              const isHistory = viewMode === 'history';
              
              const accentColor = isHistory ? 'bg-green-500' : (overdue ? 'bg-red-500' : 'bg-blue-500');
              const badgeBg = isHistory ? 'bg-green-500/10 text-green-600 dark:text-green-400' : (overdue ? 'bg-red-500/10 text-red-600 dark:text-red-400' : 'bg-blue-500/10 text-blue-600 dark:text-blue-400');
              
              return (
              <div 
                key={task.id}
                onClick={() => setSelectedTask(task)} 
                className={`
                  group relative pl-5 pr-6 py-6 rounded-2xl border transition-all duration-300 hover:shadow-xl hover:-translate-y-1 cursor-pointer flex flex-col justify-between overflow-hidden
                  ${isDarkMode ? 'bg-[#1e293b] border-gray-700 hover:border-gray-500' : 'bg-white border-gray-200 hover:border-blue-200'}
                `}
              >
                <div className={`absolute left-0 top-0 bottom-0 w-1.5 ${accentColor}`} />

                <div>
                    <div className="flex justify-between items-start mb-4">
                    <span className={`text-xs font-bold px-3 py-1.5 rounded-full uppercase tracking-wide flex items-center gap-1.5 ${badgeBg}`}>
                        {isHistory ? <CheckCircle size={14}/> : (overdue ? <AlertCircle size={14}/> : <Clock size={14}/>)}
                        {isHistory ? 'Completed' : (overdue ? 'Overdue' : 'Active')}
                    </span>
                    <button className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">
                        <MoreHorizontal size={20} />
                    </button>
                    </div>

                    <h3 className={`font-extrabold text-lg mb-2 line-clamp-1 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{task.title}</h3>
                    
                    <p className={`text-sm line-clamp-2 mb-4 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                        {task.description}
                    </p>
                </div>

                <div className="space-y-4 mt-auto">
                    
                    {/* 🟢 MODIFIED: Now shows Assigned Date AND Due Date stacked */}
                    <div className="flex items-start justify-between">
                        {task.type && (
                            <span className={`text-xs font-semibold px-2.5 py-1 rounded-md h-fit ${isDarkMode ? 'bg-gray-800 text-gray-300' : 'bg-gray-100 text-gray-600'}`}>
                                {task.type}
                            </span>
                        )}
                        
                        <div className="flex flex-col gap-1 text-xs font-semibold text-right">
                            <div className={`flex items-center justify-end gap-1.5 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                                <span>Assigned: {task.assignedDate}</span>
                            </div>
                            <div className={`flex items-center justify-end gap-1.5 ${overdue && !isHistory ? 'text-red-500' : (isDarkMode ? 'text-gray-400' : 'text-gray-500')}`}>
                                <span>Due: {task.deadline}</span>
                            </div>
                        </div>
                    </div>

                    <div className={`flex items-center justify-between pt-4 border-t ${isDarkMode ? 'border-gray-700/50' : 'border-gray-100'}`}>
                        <div className="flex items-center gap-2.5">
                            <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white ${accentColor}`}>
                                {task.assignedBy.charAt(0).toUpperCase()}
                            </div>
                            <span className={`text-xs font-medium ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>{task.assignedBy}</span>
                        </div>
                        <div className={`flex items-center gap-1 text-sm font-bold opacity-0 group-hover:opacity-100 transition-opacity ${isHistory ? 'text-green-500' : 'text-blue-500'}`}>
                            View <ChevronRight size={16} />
                        </div>
                    </div>
                </div>
              </div>
            )})}
          </div>
        )}

        {!loading && (viewMode === 'pending' ? pendingTasks : completedTasks).length === 0 && (
          <div className={`text-center py-24 rounded-2xl border border-dashed ${isDarkMode ? 'border-gray-700 bg-[#1e293b]/50' : 'border-gray-300 bg-gray-50'}`}>
            <CheckCircle size={56} className={`mx-auto mb-4 ${isDarkMode ? 'text-gray-600' : 'text-gray-300'}`} />
            <h3 className="text-xl font-bold mb-2">You're all caught up!</h3>
            <p className={isDarkMode ? 'text-gray-400' : 'text-gray-500'}>No tasks found in the {viewMode} view.</p>
          </div>
        )}

      </main>

      {/* ================= CENTERED MODAL ================= */}
      <div className={`fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 transition-all duration-300 ease-out ${selectedTask ? 'opacity-100 visible' : 'opacity-0 invisible pointer-events-none'}`}>
        
        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setSelectedTask(null)} />

        <div className={`relative w-full max-w-md max-h-[90vh] flex flex-col shadow-2xl rounded-2xl overflow-hidden transform transition-all duration-300 ease-out ${selectedTask ? 'scale-100 translate-y-0' : 'scale-95 translate-y-8'} ${isDarkMode ? 'bg-[#0f172a] border border-gray-800' : 'bg-white border border-gray-200'}`}>
          
          {selectedTask && (
            <div className="flex flex-col h-full overflow-hidden">
              
              <div className={`p-6 border-b flex justify-between items-start shrink-0 ${isDarkMode ? 'bg-[#1e293b] border-gray-800' : 'bg-gray-50 border-gray-200'}`}>
                <div>
                  <span className={`inline-block text-xs font-bold px-2.5 py-1 rounded-full uppercase tracking-wider mb-3 ${isDarkMode ? 'bg-blue-500/20 text-blue-400' : 'bg-blue-100 text-blue-700'}`}>
                      {selectedTask.type || 'Task'}
                  </span>
                  <h2 className="text-2xl font-extrabold mb-3 leading-tight">{selectedTask.title}</h2>
                  
                  {/* 🟢 MODIFIED: Added Assigned Date to Modal Header */}
                  <div className={`text-sm flex flex-col gap-1.5 font-medium ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                    <span className="flex items-center gap-2">
                      <Clock size={15} className={isDarkMode ? 'text-gray-500' : 'text-gray-400'}/> Assigned: {selectedTask.assignedDate}
                    </span>
                    <span className={`flex items-center gap-2 ${isOverdue(selectedTask.deadlineRaw) && viewMode === 'pending' ? 'text-red-500' : ''}`}>
                      <Calendar size={15} className={isDarkMode ? 'text-gray-500' : 'text-gray-400'}/> Due: {selectedTask.deadline}
                    </span>
                  </div>
                </div>
                <button onClick={() => setSelectedTask(null)} className={`p-2 rounded-full transition-colors ${isDarkMode ? 'hover:bg-gray-700 text-gray-400 hover:text-white' : 'hover:bg-gray-200 text-gray-500 hover:text-gray-900'}`}>
                  <X size={24} />
                </button>
              </div>

              <div className="p-6 overflow-y-auto">
                <div className="mb-8">
                  <h4 className={`text-xs font-extrabold uppercase tracking-wider mb-3 ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`}>Description</h4>
                  <div className={`p-5 rounded-xl border text-sm leading-relaxed whitespace-pre-wrap ${isDarkMode ? 'bg-[#1e293b] border-gray-800 text-gray-300' : 'bg-gray-50 border-gray-100 text-gray-700'}`}>
                    {selectedTask.description}
                  </div>
                </div>

                <div className="mb-2">
                  <h4 className={`text-xs font-extrabold uppercase tracking-wider mb-3 ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`}>Assigned By</h4>
                  <div className={`flex items-center gap-4 p-4 rounded-xl border ${isDarkMode ? 'bg-[#1e293b] border-gray-800' : 'bg-gray-50 border-gray-100'}`}>
                    <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-sm font-bold text-white shadow-sm">
                      {selectedTask.assignedBy.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="font-bold text-base">{selectedTask.assignedBy}</p>
                      <p className={`text-xs font-medium ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>{selectedTask.assignedByEmail}</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className={`p-6 border-t shrink-0 ${isDarkMode ? 'bg-[#1e293b] border-gray-800' : 'bg-gray-50 border-gray-200'}`}>
                 {viewMode === 'pending' ? (
                   <button
                   onClick={handleSubmitCompleteTask(selectedTask.id)}
                   className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 rounded-xl shadow-md transition-all active:scale-[0.98]">
                     Submit Work
                   </button>
                 ) : (
                   <div className="w-full text-center py-3.5 text-green-600 bg-green-50 rounded-xl border border-green-200 font-bold dark:bg-green-500/10 dark:text-green-400 dark:border-green-500/20">
                     ✓ Task Completed
                   </div>
                 )}
              </div>

            </div>
          )}
        </div>
      </div>

    </div>
  );
};

const NavItem = ({ action = () => {}, icon, label, isDarkMode, active = false }) => {
  return (
    <div 
      onClick={action}
      className={`
        flex items-center gap-2 cursor-pointer font-bold transition-all px-4 py-2.5 rounded-lg select-none text-sm
        ${active 
          ? 'text-blue-600 bg-blue-50 dark:text-blue-400 dark:bg-blue-500/10' 
          : isDarkMode 
            ? 'text-gray-400 hover:text-white hover:bg-gray-800' 
            : 'text-gray-500 hover:text-gray-900 hover:bg-gray-100'
        }
      `}
    >
      {icon}
      <span>{label}</span>
    </div>
  );
};

export default AdminDashBoard;