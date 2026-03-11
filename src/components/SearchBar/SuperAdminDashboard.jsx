import { useState, useEffect } from 'react';
import { fetchWithAutoRefresh } from '../../Utils/FetchWithAuth'; 
import { 
  LayoutDashboard, Search, ClipboardList, AlertTriangle, UserPlus, 
  Users, Bell, ChevronDown, Filter, MoreVertical, Plus, CalendarDays, 
  Clock, CheckCircle2, ArrowLeft, Trash2, Send, Mail
} from 'lucide-react';

const SuperAdminDashboard = () => {
  const API_URL = import.meta.env.VITE_API_URL;
  const [activeTab, setActiveTab] = useState('Overview');
  
  // ==========================================
  // 🟢 STATE: DASHBOARD DATA FROM BACKEND
  // ==========================================
  const [taskMatrix, setTaskMatrix] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [isDashboardLoading, setIsDashboardLoading] = useState(true);

  // --- SEARCH & ASSIGN STATE ---
  const [searchTerm, setSearchTerm] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [searchResults, setSearchResults] = useState([]);
  const [searchError, setSearchError] = useState("");
  
  const [selectedAdmin, setSelectedAdmin] = useState(null); 
  const [tasksForm, setTasksForm] = useState([{ title: "", description: "", deadline: "", taskType: "Assignment" }]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // --- ADD ADMIN STATE ---
  const [inviteEmail, setInviteEmail] = useState("");
  const [isInviting, setIsInviting] = useState(false);

  // ==========================================
  // 🟢 FETCH DASHBOARD DATA
  // ==========================================
  const fetchDashboardData = async () => {
    setIsDashboardLoading(true);
    try {
      const response = await fetchWithAutoRefresh(`${API_URL}/api/superAdmin/adminCurrentTask`);

      if (response?.success) {
        const rawReports = response.data?.data?.reports || response.data?.reports || [];
        const rawTasks = response.data?.data?.adminTasks || response.data?.adminTasks || [];

        // 1. Format Backend Tasks
        const formattedTasks = rawTasks.map(t => {
          // Check if completed safely (case-insensitive)
          const isTaskDone = t.status && t.status.toLowerCase() === 'completed';
          
          let finalStatus = isTaskDone ? 'Completed' : 'Pending';

          // OVERDUE LOGIC: If not done, compare deadline to today
          if (!isTaskDone && t.deadline) {
             const today = new Date();
             today.setHours(0, 0, 0, 0); // Strip time for accurate day comparison
             
             const deadlineDate = new Date(t.deadline);
             deadlineDate.setHours(0, 0, 0, 0);

             if (deadlineDate < today) {
                finalStatus = 'Overdue'; // Change status to Overdue if missed!
             }
          }

          return {
            id: t._id.slice(-5).toUpperCase(), 
            description: t.title || t.description || "No description",
            admin: t.assignedTo?.username || "Unknown Admin",
            assigned: t.createdAt ? t.createdAt : (t.taskUploadDate ? t.taskUploadDate : new Date()),
            deadline: t.deadline,
            submitted: isTaskDone ? t.updatedAt : null, 
            status: finalStatus,
          };
        });

        // 2. Format Backend Reports
        const formattedComplaints = rawReports.map(r => ({
          id: r._id,
          admin: r.assignedTo?.username || "Unknown",
          filedBy: r.reportedBy?.username || "Anonymous",
          reason: r.description || r.reason || "No details provided",
          date: r.createdAt || new Date(),
          status: r.status === 'pending' ? 'New' : r.status,
        }));

        // Sort tasks: Overdue top, Pending middle, Completed bottom
        formattedTasks.sort((a, b) => {
            const priority = { 'Overdue': 1, 'Pending': 2, 'Completed': 3 };
            if (priority[a.status] !== priority[b.status]) {
                return priority[a.status] - priority[b.status];
            }
            // Tie-breaker: newest assigned first
            return new Date(b.assigned) - new Date(a.assigned);
        });

        setTaskMatrix(formattedTasks);
        setComplaints(formattedComplaints);
      }
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
    } finally {
      setIsDashboardLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  // Reusable Page Header
  const PageHeader = ({ title, description, action }) => (
    <div className="flex items-center justify-between mb-8 gap-4">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-gray-950">{title}</h1>
        <p className="text-sm text-gray-600 mt-1">{description}</p>
      </div>
      {action && action}
    </div>
  );

  // ==========================================
  // LOGIC: SEARCH ADMINS
  // ==========================================
  const handleSearchSubmit = async (e) => {
    e.preventDefault();
    if (!searchTerm.trim()) return;
    
    setIsSearching(true);
    setSearchError("");
    setSearchResults([]);

    try {
      const response = await fetchWithAutoRefresh(
        `${API_URL}/api/superAdmin/searchAdmin`,
        "POST", "application/json",
        JSON.stringify({ adminName: searchTerm })
      );

      if (!response.success) {
        setSearchError(response.message || "Admin not found");
        return;
      }

      const adminsList = response.data.map((item) => ({
        id: item._id,
        name: item.username,     
        avatar: item.profilePic,   
        email: item.email,
        gender: item.gender,
      }));

      if (adminsList.length === 0) setSearchError("No Admins found.");
      else setSearchResults(adminsList);

    } catch (error) {
      console.error("Error searching:", error);
      setSearchError("Something went wrong with the search.");
    } finally {
      setIsSearching(false);
    }
  };

  // ==========================================
  // LOGIC: ASSIGN TASKS DYNAMIC FORM
  // ==========================================
  const handleTaskInputChange = (index, field, value) => {
    const updatedTasks = [...tasksForm];
    updatedTasks[index][field] = value;
    setTasksForm(updatedTasks);
  };

  const handleAddTaskField = () => setTasksForm([...tasksForm, { title: "", description: "", deadline: "", taskType: "Assignment" }]);
  const handleRemoveTaskField = (indexToRemove) => setTasksForm(tasksForm.filter((_, idx) => idx !== indexToRemove));

  const handleSubmitTasks = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    let allSuccess = true;
    for (const task of tasksForm) {
        try {
            const payload = { id: selectedAdmin.id, email: selectedAdmin.email, ...task };
            await fetchWithAutoRefresh(
                `${API_URL}/api/superAdmin/task/SuperAdmin`,
                "POST", "application/json",
                JSON.stringify(payload)
            );
        } catch (error) {
            console.error("Failed to assign task", error);
            allSuccess = false;
        }
    }

    setIsSubmitting(false);
    if (allSuccess) {
        alert("All tasks assigned successfully!");
        setSelectedAdmin(null); 
        setTasksForm([{ title: "", description: "", deadline: "", taskType: "Assignment" }]); 
        fetchDashboardData(); // Refresh matrix data automatically
    } else {
        alert("Some tasks failed to assign. Check console.");
    }
  };

  // ==========================================
  // LOGIC: ADD ADMIN (SEND INVITE EMAIL)
  // ==========================================
  const handleInviteSubmit = async (e) => {
    e.preventDefault();
    if (!inviteEmail) return alert("Please enter an email");

    setIsInviting(true);

    try {
      const response = await fetchWithAutoRefresh(
        `${API_URL}/api/admin/invite`, 
        'POST', 
        'application/json', 
        JSON.stringify({ email: inviteEmail })
      );

      if (response?.success) {
        alert('Email sent successfully!');
        setInviteEmail(""); 
      } else {
        alert(response?.message || "Something went wrong");
      }
    } catch (mailError) {
      console.error("Error sending email:", mailError);
      alert(mailError.message || "Unknown Connection Error"); 
    } finally {
      setIsInviting(false);
    }
  };

  // ==========================================
  // RENDER TABS
  // ==========================================
  
  const renderOverview = () => {
    const pendingCount = taskMatrix.filter(t => t.status === 'Pending').length;
    const completedCount = taskMatrix.filter(t => t.status === 'Completed').length;
    const overdueCount = taskMatrix.filter(t => t.status === 'Overdue').length;

    return (
      <>
        <PageHeader title="Welcome back, Super Admin" description="Here’s a snapshot of the university portal operations." />
        {isDashboardLoading ? (
          <div className="flex justify-center py-20"><div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div></div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <StatCard icon={<Users className="text-blue-600"/>} label="Active Admins" value="-- " />
            <StatCard icon={<ClipboardList className="text-yellow-600"/>} label="Pending Tasks" value={pendingCount} />
            <StatCard icon={<CheckCircle2 className="text-green-600"/>} label="Tasks Completed" value={completedCount} />
            <StatCard icon={<AlertTriangle className="text-red-600"/>} label={overdueCount > 0 ? "Overdue Tasks" : "New Complaints"} value={overdueCount > 0 ? overdueCount : complaints.length} color="red" />
          </div>
        )}
      </>
    );
  };

  const renderSearchAssign = () => {
    if (selectedAdmin) {
      return (
        <div className="max-w-4xl mx-auto">
          <button onClick={() => setSelectedAdmin(null)} className="flex items-center gap-2 text-gray-500 hover:text-blue-600 font-semibold mb-6 transition-colors">
            <ArrowLeft size={18} /> Back to Search Results
          </button>
          <PageHeader title="Delegate Tasks" description="Assign multiple responsibilities to the selected administrator." />

          <div className="flex items-center gap-4 p-5 bg-white border border-gray-200 rounded-2xl shadow-sm mb-8">
            <div className="w-14 h-14 rounded-full overflow-hidden bg-slate-800 text-white flex items-center justify-center font-bold text-xl">
               {selectedAdmin.avatar ? <img src={selectedAdmin.avatar} alt="Profile" className="w-full h-full object-cover"/> : selectedAdmin.name.charAt(0)}
            </div>
            <div>
              <h3 className="text-lg font-bold text-gray-900">{selectedAdmin.name}</h3>
              <p className="text-sm text-gray-500">{selectedAdmin.email}</p>
            </div>
          </div>

          <form onSubmit={handleSubmitTasks} className="space-y-6">
            {tasksForm.map((task, index) => (
              <div key={index} className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm relative group transition-all hover:border-blue-200">
                <div className="flex justify-between items-center mb-4 pb-4 border-b border-gray-100">
                  <h4 className="font-extrabold text-blue-600 uppercase tracking-wider text-xs">Task #{index + 1}</h4>
                  {tasksForm.length > 1 && (
                    <button type="button" onClick={() => handleRemoveTaskField(index)} className="text-red-400 hover:text-red-600 flex items-center gap-1 text-xs font-bold transition">
                      <Trash2 size={14} /> Remove
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-4">
                  <div className="space-y-1.5 md:col-span-2">
                    <label className="text-sm font-semibold text-gray-700">Task Title</label>
                    <input type="text" required placeholder="e.g. Verify 2024 Math PYQs" className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-100 outline-none text-sm" value={task.title} onChange={(e) => handleTaskInputChange(index, 'title', e.target.value)} />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-gray-700">Deadline</label>
                    <input type="date" required className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-100 outline-none text-sm" value={task.deadline} onChange={(e) => handleTaskInputChange(index, 'deadline', e.target.value)} />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-gray-700">Task Type</label>
                    <select className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-100 outline-none text-sm" value={task.taskType} onChange={(e) => handleTaskInputChange(index, 'taskType', e.target.value)}>
                      <option value="Assignment">Assignment</option>
                      <option value="Review">Review</option>
                      <option value="Upload">Upload</option>
                    </select>
                  </div>
                  <div className="space-y-1.5 md:col-span-2">
                    <label className="text-sm font-semibold text-gray-700">Description</label>
                    <textarea required placeholder="Detailed instructions for the admin..." rows="3" className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-100 outline-none text-sm resize-none" value={task.description} onChange={(e) => handleTaskInputChange(index, 'description', e.target.value)} />
                  </div>
                </div>
              </div>
            ))}

            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <button type="button" onClick={handleAddTaskField} className="flex items-center justify-center gap-2 flex-1 bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold py-3.5 rounded-xl border border-blue-200 transition">
                <Plus size={18} /> Add Another Task
              </button>
              <button type="submit" disabled={isSubmitting} className={`flex items-center justify-center gap-2 flex-1 font-bold py-3.5 rounded-xl text-white transition shadow-md ${isSubmitting ? 'bg-slate-400 cursor-not-allowed' : 'bg-slate-900 hover:bg-slate-800'}`}>
                <Send size={18} /> {isSubmitting ? 'Assigning...' : 'Dispatch All Tasks'}
              </button>
            </div>
          </form>
        </div>
      );
    }

    return (
      <>
        <PageHeader title="Search & Assign Tasks" description="Find specific administrators and delegate responsibilities." />
        <form onSubmit={handleSearchSubmit} className="relative mb-8 max-w-2xl flex gap-3">
          <div className="relative flex-1">
             <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
             <input type="text" required placeholder="Enter Admin Name or Email..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full pl-12 pr-4 py-3.5 bg-white border border-gray-200 rounded-xl shadow-sm focus:ring-2 focus:ring-blue-200 outline-none transition" />
          </div>
          <button type="submit" disabled={isSearching} className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-8 rounded-xl shadow-sm transition disabled:opacity-70">
            {isSearching ? 'Searching...' : 'Search'}
          </button>
        </form>

        {searchError && <div className="p-4 mb-6 bg-red-50 text-red-600 border border-red-100 rounded-xl font-medium">{searchError}</div>}

        {!isSearching && searchResults.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {searchResults.map(admin => (
              <div key={admin.id} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col items-center text-center group hover:border-blue-200 transition-colors">
                <div className="w-16 h-16 rounded-full bg-slate-800 text-white overflow-hidden flex items-center justify-center font-bold text-3xl mb-4 group-hover:scale-105 transition-transform shadow-md">
                   {admin.avatar ? <img src={admin.avatar} alt="Profile" className="w-full h-full object-cover"/> : admin.name.charAt(0)}
                </div>
                <h3 className="font-bold text-lg text-gray-900">{admin.name}</h3>
                <p className="text-sm text-gray-500 mb-1">{admin.email}</p>
                <span className="text-xs font-semibold px-3 py-1 bg-gray-100 text-gray-600 rounded-full mb-5">{admin.gender || 'Admin'}</span>
                <div className="w-full pt-5 border-t border-gray-100">
                    <button onClick={() => setSelectedAdmin(admin)} className="w-full flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-800 text-white text-sm font-bold py-2.5 rounded-xl transition shadow-sm">
                        <Plus size={16} /> Assign Tasks
                    </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </>
    );
  };

  const renderTaskMatrix = () => {
    return (
        <>
          <PageHeader title="Task Allocation Matrix" description="Detailed tracking of all tasks and administrator performance." />
          
          {isDashboardLoading ? (
            <div className="flex justify-center py-20"><div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div></div>
          ) : taskMatrix.length === 0 ? (
             <div className="text-center py-20 bg-white border border-dashed border-gray-300 rounded-2xl text-gray-500 font-medium">No tasks found.</div>
          ) : (
            <div className="bg-white p-2 rounded-2xl border border-gray-100 shadow-sm overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-100">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Task ID</th>
                    <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Description</th>
                    <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Assigned To</th>
                    <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Assign Date</th>
                    <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Submit Date</th>
                    <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {taskMatrix.map((task, idx) => (
                    <tr key={idx} className="hover:bg-gray-50/50">
                      <td className="px-4 py-4 text-xs font-mono text-gray-500">#{task.id}</td>
                      <td className="px-4 py-4 text-sm font-semibold max-w-xs truncate">{task.description}</td>
                      <td className="px-4 py-4 text-sm font-medium">{task.admin}</td>
                      <td className="px-4 py-4 text-sm text-gray-600">
                        <CalendarDays size={14} className="inline mr-1 text-gray-400"/>
                        {new Date(task.assigned).toLocaleDateString()}
                      </td>
                      
                      <td className="px-4 py-4 text-sm text-gray-600">
                        {task.submitted ? (
                           <>
                             <CheckCircle2 size={14} className="inline mr-1 text-green-500"/>
                             {new Date(task.submitted).toLocaleDateString()}
                           </>
                        ) : (
                           <span className="text-gray-400 italic">Awaiting</span>
                        )}
                      </td>

                      {/* OVERDUE BADGE STYLING APPLIED */}
                      <td className="px-4 py-4 text-sm">
                          <span className={`text-xs font-bold px-3 py-1 rounded-full ${
                              task.status === "Completed" ? 'bg-green-100 text-green-700' : 
                              task.status === "Overdue" ? 'bg-red-100 text-red-700' : 
                              'bg-blue-100 text-blue-700'
                          }`}>
                            {task.status}
                          </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
    );
  };

  const renderComplaints = () => (
    <>
      <PageHeader title="Admin Complaints Center" description="Review and resolve grievances filed against university administrators." />
      
      {isDashboardLoading ? (
         <div className="flex justify-center py-20"><div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div></div>
      ) : complaints.length === 0 ? (
         <div className="text-center py-20 bg-white border border-dashed border-gray-300 rounded-2xl text-gray-500 font-medium">No pending complaints.</div>
      ) : (
        <div className="space-y-6">
          {complaints.map(comp => (
            <div key={comp.id} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col md:flex-row md:items-center gap-6">
               <div className="p-4 rounded-xl bg-red-50 border border-red-100 shrink-0">
                  <AlertTriangle className="text-red-600" size={32} />
               </div>
               <div className="grow space-y-2">
                  <div className="flex items-center justify-between gap-4">
                      <h3 className="text-lg font-bold text-gray-950">Issue with: {comp.admin}</h3>
                      <span className={`text-xs font-bold px-3 py-1 rounded-full ${comp.status === 'New' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'}`}>{comp.status}</span>
                  </div>
                  <p className="text-sm text-gray-700 bg-gray-50 p-4 rounded-lg border border-gray-100 whitespace-pre-wrap">{comp.reason}</p>
                  <div className="flex items-center gap-6 text-xs text-gray-500 pt-2 font-medium">
                      <span>Filed By: <strong className="text-gray-700">{comp.filedBy}</strong></span>
                      <span>Date Filed: {new Date(comp.date).toLocaleDateString()}</span>
                  </div>
               </div>
               <div className="shrink-0 flex flex-col gap-2 w-full md:w-auto">
                  <button className="bg-gray-100 hover:bg-gray-200 text-gray-800 text-sm font-bold px-5 py-2.5 rounded-xl transition">Ignore</button>
                  <button className="bg-slate-900 hover:bg-slate-800 text-white text-sm font-bold px-5 py-2.5 rounded-xl transition">Take Action</button>
               </div>
            </div>
          ))}
        </div>
      )}
    </>
  );

  const renderAddAdmin = () => (
    <>
      <PageHeader title="Onboard New Administrator" description="Send an official invitation link to onboard a new staff member." />
      
      <div className="max-w-xl mx-auto mt-10">
        <div className="bg-white p-8 rounded-2xl border border-gray-100 shadow-lg relative overflow-hidden">
          <div className="absolute -right-10 -top-10 bg-blue-50 w-40 h-40 rounded-full opacity-50 pointer-events-none"></div>
          <div className="relative z-10 flex flex-col items-center text-center mb-8">
             <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mb-4 shadow-sm">
                <Mail size={28} />
             </div>
             <h2 className="text-2xl font-extrabold text-gray-900">Invite Admin</h2>
             <p className="text-gray-500 text-sm mt-1 max-w-xs">They will receive an email with instructions to set up their account and profile.</p>
          </div>

          <form onSubmit={handleInviteSubmit} className="relative z-10 space-y-5">
            <div className="space-y-1.5">
               <label className="text-sm font-bold text-gray-700">Official Email Address</label>
               <input type="email" placeholder="name@university.edu" value={inviteEmail} onChange={(e) => setInviteEmail(e.target.value)} required className="w-full px-4 py-3.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-100 outline-none transition-all placeholder:text-gray-400 font-medium" />
            </div>
            
            <button type="submit" disabled={isInviting} className={`w-full flex items-center justify-center gap-2 py-3.5 rounded-xl font-bold text-white shadow-md transition-all active:scale-[0.98] ${isInviting ? 'bg-blue-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700 hover:shadow-lg'}`}>
               {isInviting ? (
                  <><svg className="h-5 w-5 animate-spin text-white" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg> Sending Invitation...</>
               ) : (
                  <><Send size={18} /> Send Invite Link</>
               )}
            </button>
          </form>
        </div>
      </div>
    </>
  );

  // --- MAIN LAYOUT RENDER ---
  return (
    <div className="min-h-screen bg-[#f8fafc] flex font-sans">
      
      {/* ================= SIDEBAR ================= */}
      <aside className="w-64 bg-slate-950 p-6 flex flex-col sticky top-0 h-screen z-40">
        <div className="flex items-center gap-3 font-bold text-xl text-white tracking-wide mb-12">
          <div className="bg-blue-600 p-2 rounded-lg"><LayoutDashboard className="w-5 h-5 text-white" /></div>
          <span>SuperAdmin</span>
        </div>
        
        <nav className="grow space-y-2">
          <SidebarItem icon={<LayoutDashboard size={20}/>} label="Overview" active={activeTab === 'Overview'} onClick={() => setActiveTab('Overview')} />
          <SidebarItem icon={<Search size={20}/>} label="Assign Task" active={activeTab === 'Assign Task'} onClick={() => {setActiveTab('Assign Task'); setSelectedAdmin(null);}} />
          <SidebarItem icon={<ClipboardList size={20}/>} label="Task Matrix" active={activeTab === 'Task Matrix'} onClick={() => setActiveTab('Task Matrix')} />
          <SidebarItem icon={<AlertTriangle size={20}/>} label="Complaints" active={activeTab === 'Complaints'} onClick={() => setActiveTab('Complaints')} />
          <SidebarItem icon={<UserPlus size={20}/>} label="Add Admin" active={activeTab === 'Add Admin'} onClick={() => setActiveTab('Add Admin')} />
        </nav>
      </aside>

      {/* ================= MAIN AREA ================= */}
      <div className="flex-1 flex flex-col">
        <header className="sticky top-0 bg-[#f8fafc]/80 backdrop-blur-md px-8 py-4 border-b border-gray-100 z-30">
            <div className="flex items-center justify-between gap-6">
                <div className="text-sm font-medium text-gray-500">UniPortal / <span className="text-gray-900 font-semibold">{activeTab}</span></div>
            </div>
        </header>

        <main className="flex-1 p-8 xl:p-12">
          {activeTab === 'Overview' && renderOverview()}
          {activeTab === 'Assign Task' && renderSearchAssign()}
          {activeTab === 'Task Matrix' && renderTaskMatrix()}
          {activeTab === 'Complaints' && renderComplaints()}
          {activeTab === 'Add Admin' && renderAddAdmin()}
        </main>
      </div>
    </div>
  );
};

// --- SMALL REUSABLE COMPONENTS ---
const SidebarItem = ({ icon, label, active, onClick }) => (
  <button onClick={onClick} className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-lg text-sm font-semibold transition-all select-none ${active ? 'bg-blue-600 text-white shadow-md' : 'text-slate-300 hover:text-white hover:bg-slate-800'}`}>
    {icon} <span>{label}</span>
  </button>
);

const StatCard = ({ icon, label, value, color="blue" }) => (
  <div className={`bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-5 border-l-4 ${color === 'red' ? 'border-l-red-500' : 'border-l-blue-500'}`}>
    <div className={`p-3.5 rounded-xl ${color === 'red' ? 'bg-red-50' : 'bg-blue-50'}`}>{icon}</div>
    <div>
      <p className="text-sm text-gray-500 font-medium mb-1">{label}</p>
      <p className="text-3xl font-extrabold text-gray-950 tracking-tight">{value}</p>
    </div>
  </div>
);

export default SuperAdminDashboard;