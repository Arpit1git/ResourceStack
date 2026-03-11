import { useState, useEffect } from 'react';
import { fetchWithAutoRefresh } from '../../Utils/FetchWithAuth';
import { 
  FileText, BookOpen, CheckCircle, XCircle, Eye, 
  Calendar, User, ShieldCheck
} from 'lucide-react';

const AdminVerify = () => {
  const API_URL = import.meta.env.VITE_API_URL;
  
  // --- STATE ---
  const [activeTab, setActiveTab] = useState('notes'); // 'notes' or 'pyqs'
  const [pendingNotes, setPendingNotes] = useState([]);
  const [pendingPyqs, setPendingPyqs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null); 

  // --- FETCH DATA (Unified Route) ---
  const fetchPendingResources = async () => {
    setLoading(true);
    try {
      // 🟢 Calls the single endpoint which runs Promise.all() on the backend
      const response = await fetchWithAutoRefresh(`${API_URL}/api/admin/handleIssue/pendingResources`);

      console.log("response from AdminVerify : : ",response);
      

      if (response?.success) {
        setPendingNotes(response.data?.notes || response.notes || []);
        setPendingPyqs(response.data?.pyqs || response.pyqs || []);
      }
    } catch (error) {
      console.error("Error fetching pending resources:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPendingResources();
  }, []);

  // --- ACTION HANDLER ---
  const handleVerify = async (resourceId, resourceType, action) => {
    const confirmMessage = action === 'REJECTED' 
      ? `Are you sure you want to REJECT and DELETE this ${resourceType}?` 
      : `Approve this ${resourceType} for all students?`;

    if (!window.confirm(confirmMessage)) return;

    setProcessingId(resourceId);

    try {
      const payload = { resourceId, resourceType, action };

      const response = await fetchWithAutoRefresh(
        `${API_URL}/api/admin/handleIssue/verifyResource`,
        'PUT',
        'application/json',
        JSON.stringify(payload)
      );

      // 🟢 SUCCESS OR CLASH HANDLING
      // If success, OR if another admin already did it (409 conflict), remove it from screen!
      if (response?.success || (response?.message && response.message.includes("Another Admin"))) {
        
        if (!response.success) {
           alert(response.message); // Tell them the other admin beat them to it
        }

        // Remove from local UI
        if (resourceType === 'Note') {
          setPendingNotes(prev => prev.filter(note => note._id !== resourceId));
        } else {
          setPendingPyqs(prev => prev.filter(pyq => pyq._id !== resourceId));
        }
      } else {
        alert(response?.message || "Failed to process the request.");
      }
    } catch (error) {
      console.error("Verification error:", error);
      alert("A network error occurred.");
    } finally {
      setProcessingId(null);
    }
  };

  // --- RENDER HELPERS ---
  const activeData = activeTab === 'notes' ? pendingNotes : pendingPyqs;
  const resourceString = activeTab === 'notes' ? 'Note' : 'Pyq';

  return (
    <div className="min-h-screen bg-gray-50 p-6 md:p-10 font-sans text-gray-800">
      <div className="max-w-6xl mx-auto">
        
        {/* Header */}
        <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-gray-900 flex items-center gap-3">
              <ShieldCheck className="text-blue-600" size={36} />
              Resource Verification
            </h1>
            <p className="text-gray-500 mt-2 font-medium">Review and approve study materials uploaded by students.</p>
          </div>

          <div className="flex p-1 bg-white border border-gray-200 rounded-xl shadow-sm w-fit">
            <button 
              onClick={() => setActiveTab('notes')}
              className={`flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-bold transition-all ${activeTab === 'notes' ? 'bg-blue-50 text-blue-700 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
            >
              <FileText size={16} /> Notes ({pendingNotes.length})
            </button>
            <button 
              onClick={() => setActiveTab('pyqs')}
              className={`flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-bold transition-all ${activeTab === 'pyqs' ? 'bg-purple-50 text-purple-700 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
            >
              <BookOpen size={16} /> PYQs ({pendingPyqs.length})
            </button>
          </div>
        </div>

        {/* Loading State */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-32 space-y-4">
             <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
             <p className="text-gray-500 font-medium">Loading pending items...</p>
          </div>
        ) : activeData.length === 0 ? (
          <div className="bg-white border border-dashed border-gray-300 rounded-2xl p-16 text-center shadow-sm">
            <CheckCircle className="mx-auto text-green-500 mb-4" size={56} />
            <h3 className="text-xl font-bold text-gray-800 mb-2">All Caught Up!</h3>
            <p className="text-gray-500">There are no pending {activeTab === 'notes' ? 'Notes' : 'PYQs'} awaiting verification.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {activeData.map((item) => (
              <div key={item._id} className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden flex flex-col transition-all hover:shadow-md hover:border-blue-200">
                
                <div className="p-6 flex-1">
                  <div className="flex items-start justify-between mb-4">
                    <span className={`text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider ${activeTab === 'notes' ? 'bg-blue-100 text-blue-700' : 'bg-purple-100 text-purple-700'}`}>
                      {resourceString}
                    </span>
                    <span className="text-xs text-gray-400 flex items-center gap-1 font-medium">
                      <Calendar size={14} /> {new Date(item.createdAt).toLocaleDateString()}
                    </span>
                  </div>

                  <h3 className="text-lg font-extrabold text-gray-900 mb-1 line-clamp-2" title={item.title}>
                    {item.title}
                  </h3>
                  
                  {activeTab === 'pyqs' && (
                     <div className="flex gap-2 mt-2 mb-3">
                        <span className="text-xs font-semibold bg-gray-100 text-gray-600 px-2 py-1 rounded">{item.year}</span>
                        <span className="text-xs font-semibold bg-gray-100 text-gray-600 px-2 py-1 rounded">{item.examType}</span>
                        <span className="text-xs font-semibold bg-gray-100 text-gray-600 px-2 py-1 rounded">Sem {item.semester}</span>
                     </div>
                  )}

                  <div className="mt-4 pt-4 border-t border-gray-100 flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 shrink-0">
                      <User size={16} />
                    </div>
                    <div className="overflow-hidden">
                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Uploaded By</p>
                      <p className="text-sm font-semibold text-gray-800 truncate">{item.uploadBy?.username || "Unknown Student"}</p>
                    </div>
                  </div>
                </div>

                <div className="p-4 bg-gray-50 border-t border-gray-100 flex flex-col gap-3">
                  <a 
                    href={item.fileUrl} 
                    target="_blank" 
                    rel="noreferrer"
                    className="w-full flex items-center justify-center gap-2 bg-white border border-gray-300 text-gray-700 py-2.5 rounded-xl text-sm font-bold shadow-sm hover:bg-gray-100 transition"
                  >
                    <Eye size={16} /> Preview Document
                  </a>

                  <div className="flex gap-3">
                    <button 
                      onClick={() => handleVerify(item._id, resourceString, 'REJECTED')}
                      disabled={processingId === item._id}
                      className="flex-1 flex items-center justify-center gap-1.5 bg-red-50 text-red-600 border border-red-200 py-2.5 rounded-xl text-sm font-bold hover:bg-red-600 hover:text-white transition disabled:opacity-50"
                    >
                      <XCircle size={16} /> Reject
                    </button>
                    
                    <button 
                      onClick={() => handleVerify(item._id, resourceString, 'APPROVED')}
                      disabled={processingId === item._id}
                      className="flex-1 flex items-center justify-center gap-1.5 bg-green-50 text-green-700 border border-green-200 py-2.5 rounded-xl text-sm font-bold hover:bg-green-600 hover:text-white transition disabled:opacity-50"
                    >
                      <CheckCircle size={16} /> Approve
                    </button>
                  </div>

                  {processingId === item._id && (
                    <p className="text-xs text-center text-blue-600 font-bold animate-pulse mt-1">Processing...</p>
                  )}
                </div>

              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
};

export default AdminVerify;