import { useState, useEffect } from 'react';
import { fetchWithAutoRefresh } from '../../Utils/FetchWithAuth';
import { 
  AlertOctagon, FileText, User, Calendar, ExternalLink, 
  ShieldAlert, CheckCircle, Trash2, MessageSquareWarning 
} from 'lucide-react';

const ReportDashboard = () => {
  const API_URL = import.meta.env.VITE_API_URL;
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch Reports
  const fetchReports = async () => {
    setLoading(true);
    try {
      const response = await fetchWithAutoRefresh(`${API_URL}/api/admin/handleIssue/handleReport`);
      console.log("response :from REPORTDashBoard:",response);
      
      if (response?.success) {
        setReports(response.data?.task || response.task || []);
      }
    } catch (error) {
      console.error("Failed to fetch reports:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const handleReportResolved = (reportId) => {
    setReports(prev => prev.filter(r => r._id !== reportId));
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6 md:p-10 font-sans text-gray-800">
      <div className="max-w-5xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-extrabold text-gray-900 flex items-center gap-3">
            <ShieldAlert className="text-red-500" size={32} />
            Moderation Queue
          </h1>
          <p className="text-gray-500 mt-2 font-medium">Review and resolve content reported by students.</p>
        </div>

        {loading && (
          <div className="flex justify-center py-20">
            <div className="w-12 h-12 border-4 border-red-500 border-t-transparent rounded-full animate-spin"></div>
          </div>
        )}

        {!loading && reports.length === 0 && (
          <div className="bg-white border border-dashed border-gray-300 rounded-2xl p-16 text-center shadow-sm">
            <CheckCircle className="mx-auto text-green-500 mb-4" size={56} />
            <h3 className="text-xl font-bold text-gray-800 mb-2">Queue is Empty!</h3>
            <p className="text-gray-500">You have no pending reports to review at this time.</p>
          </div>
        )}

        {!loading && reports.length > 0 && (
          <div className="space-y-8">
            {reports.map(report => (
              <ReportCard 
                key={report._id} 
                report={report} 
                apiUrl={API_URL} 
                onResolved={handleReportResolved} 
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

// ==============================================================
// SUB-COMPONENT: Individual Report Card
// ==============================================================
const ReportCard = ({ report, apiUrl, onResolved }) => {
  const [action, setAction] = useState('falseAlarm'); 
  const [remarks, setRemarks] = useState('');
  const [isSpam, setIsSpam] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // 🟢 DYNAMIC LOGIC: Grab whichever resource exists
  const resource = report.note || report.pyq;
  const resourceType = report.note ? 'Note' : 'PYQ';
  const uploader = resource?.uploadBy;
  const reporter = report.reportedBy;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    const payload = { resolutionAction: action, adminRemarks: remarks, isSpam: isSpam };

    try {
      const response = await fetchWithAutoRefresh(
        `${apiUrl}/api/admin/handleIssue/resolveReport/${report._id}`,
        'PUT',
        'application/json',
        JSON.stringify(payload)
      );

      if (response?.success) {
        alert("Report resolved successfully!");
        onResolved(report._id); 
      } else {
        alert(response?.message || "Failed to resolve report.");
      }
    } catch (error) {
      console.error("Resolution error:", error);
      alert("Network error while resolving.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-md border border-gray-200 overflow-hidden flex flex-col md:flex-row">
      <div className="md:w-3/5 p-6 border-b md:border-b-0 md:border-r border-gray-100 bg-gray-50/50">
        
        <div className="flex justify-between items-start mb-6">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-100 text-red-700 text-xs font-bold uppercase tracking-wider mb-2">
              <AlertOctagon size={14} /> Reported
            </span>
            <h3 className="text-xl font-bold text-gray-900 capitalize">{report.reason}</h3>
          </div>
          <span className="text-xs text-gray-500 flex items-center gap-1 font-medium">
            <Calendar size={14} /> {new Date(report.createdAt).toLocaleDateString()}
          </span>
        </div>

        {report.description && (
          <div className="mb-6 bg-white p-4 rounded-xl border border-red-100 shadow-sm relative">
             <MessageSquareWarning className="absolute top-4 right-4 text-gray-200" size={24} />
             <p className="text-sm text-gray-700 font-medium italic relative z-10">"{report.description}"</p>
          </div>
        )}

        <div className="mb-6 bg-white border border-gray-200 rounded-xl p-4 flex items-center justify-between shadow-sm">
           <div className="flex items-center gap-4">
             <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-lg flex items-center justify-center">
                <FileText size={24} />
             </div>
             <div>
                <p className="text-xs text-gray-500 font-bold uppercase tracking-wider flex items-center gap-2">
                   {resourceType} • {resource?.subject || "Unknown Subject"}
                </p>
                <p className="font-bold text-gray-900 truncate max-w-[200px]">{resource?.title || "Deleted/Missing File"}</p>
             </div>
           </div>
           {resource?.fileUrl && (
             <a href={resource.fileUrl} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-sm font-bold text-blue-600 hover:text-blue-800 bg-blue-50 hover:bg-blue-100 px-4 py-2 rounded-lg transition">
               Preview <ExternalLink size={16} />
             </a>
           )}
        </div>

        <div className="grid grid-cols-2 gap-4">
           <div className="bg-white p-3 rounded-xl border border-gray-200 flex items-center gap-3">
             <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-500"><User size={16} /></div>
             <div className="overflow-hidden">
               <p className="text-xs text-gray-500 font-medium uppercase">Reported By</p>
               <p className="text-sm font-bold text-gray-900 truncate">{reporter?.username || "Unknown"}</p>
             </div>
           </div>
           <div className="bg-white p-3 rounded-xl border border-gray-200 flex items-center gap-3">
             <div className="w-8 h-8 rounded-full bg-red-50 text-red-500 flex items-center justify-center"><ShieldAlert size={16} /></div>
             <div className="overflow-hidden">
               <p className="text-xs text-gray-500 font-medium uppercase">Uploaded By</p>
               <p className="text-sm font-bold text-gray-900 truncate">{uploader?.username || "Unknown"}</p>
             </div>
           </div>
        </div>
      </div>

      <div className="md:w-2/5 p-6 bg-white flex flex-col">
        <h4 className="text-sm font-extrabold text-gray-900 uppercase tracking-wider mb-5">Resolve Report</h4>
        <form onSubmit={handleSubmit} className="flex-1 flex flex-col">
          <div className="space-y-3 mb-6">
            <label className={`flex items-center gap-3 p-3 rounded-xl border-2 cursor-pointer transition-all ${action === 'falseAlarm' ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:bg-gray-50'}`}>
              <input type="radio" name={`action-${report._id}`} value="falseAlarm" checked={action === 'falseAlarm'} onChange={(e) => setAction(e.target.value)} className="w-4 h-4 text-blue-600 focus:ring-blue-500" />
              <span className="font-semibold text-sm">False Alarm (Keep File)</span>
            </label>
            <label className={`flex items-center gap-3 p-3 rounded-xl border-2 cursor-pointer transition-all ${action === 'deleteNote' ? 'border-red-500 bg-red-50' : 'border-gray-200 hover:bg-gray-50'}`}>
              <input type="radio" name={`action-${report._id}`} value="deleteNote" checked={action === 'deleteNote'} onChange={(e) => setAction(e.target.value)} className="w-4 h-4 text-red-600 focus:ring-red-500" />
              <span className="font-semibold text-sm flex items-center gap-2"><Trash2 size={16} className={action === 'deleteNote' ? 'text-red-500' : 'text-gray-400'}/> Delete Content</span>
            </label>
          </div>

          <div className="mb-6">
            <label className="flex items-center gap-3 cursor-pointer group">
              <input type="checkbox" checked={isSpam} onChange={(e) => setIsSpam(e.target.checked)} className="w-5 h-5 rounded border-gray-300 text-red-600 focus:ring-red-500" />
              <div className="flex flex-col">
                 <span className="text-sm font-bold text-gray-900 group-hover:text-red-600 transition-colors">Mark Uploader as Spammer</span>
                 <span className="text-xs text-gray-500">Flags their account for review.</span>
              </div>
            </label>
          </div>

          <div className="mb-6 flex-1">
             <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">Admin Remarks (Required)</label>
             <textarea required placeholder="E.g., I reviewed the file. It contains inappropriate material..." value={remarks} onChange={(e) => setRemarks(e.target.value)} className="w-full h-full min-h-[100px] p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-sm resize-none bg-gray-50" />
          </div>

          <button type="submit" disabled={isSubmitting} className={`w-full py-3.5 rounded-xl font-bold text-white transition-all shadow-md mt-auto flex items-center justify-center gap-2 ${isSubmitting ? 'bg-gray-400 cursor-not-allowed' : 'bg-slate-900 hover:bg-slate-800 hover:shadow-lg active:scale-[0.98]'}`}>
            {isSubmitting ? 'Processing...' : <><CheckCircle size={18} /> Mark as Resolved</>}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ReportDashboard;