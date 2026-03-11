

import { useState, useEffect } from "react";
import { fetchWithAutoRefresh } from "../../Utils/FetchWithAuth"; // Ensure path is correct

const AdminComplain = () => {
  const API_URL = import.meta.env.VITE_API_URL;

  const [complainInfo, setComplainInfo] = useState([]);
  const [loading, setLoading] = useState(true);

  // Tracks which specific report is currently being acted upon (stores ID string)
  const [activeReportId, setActiveReportId] = useState(null);

  // Form State
  const [adminReview, setAdminReview] = useState({
    resolutionAction: "falseAlarm", // Default value
    adminRemarks: ""
  });

  useEffect(() => {
    fetchComplaints();
  }, []);

  const fetchComplaints = async () => {
    try {
      setLoading(true);
      const response = await fetchWithAutoRefresh(
        `${API_URL}/api/admin/handleIssue/handleReport`,
        "GET",
        "application/json",
        null
      );

      if (!response.success) {
        console.log("Error fetching reports");
        return;
      }

      console.log("Fetched Reports:", response.task);

      // FIX: Mapping Logic
      const formattedReports = response.task.map((report) => ({
        id: report._id,
        reportedBy: report.reportedBy?.username || "Unknown",
        reporterEmail: report.reportedBy?.email,
        reason: report.reason || "N/A",
        description: report.description || "N/A",
        noteTitle: report.note?.title || "Deleted Note",
        noteUrl: report.note?.fileUrl,
        noteSubject: report.note?.subject,
        suspectName: report.note?.uploadBy?.username || "Unknown",
        status: report.status,
      }));

      setComplainInfo(formattedReports);
    } catch (error) {
      console.log("Error in AdminComplain:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleViewPdf = async (reportId, noteUrl) => {
    if (!reportId || !noteUrl) {
      alert("Invalid File URL");
      return;
    }

    try {
      // 1. Open PDF in new tab
      window.open(noteUrl, "_blank");

      // 2. Notify Backend that we previewed it
      const response = await fetchWithAutoRefresh(
        `${API_URL}/api/admin/handleIssue/handle/previewReport`,
        "POST",
        "application/json",
        JSON.stringify({ reportId })
      );

      if (response.success) {
        // 3. Only show the Action Form for THIS card
        setActiveReportId(reportId);
        // Reset form for fresh entry
        setAdminReview({ resolutionAction: "falseAlarm", adminRemarks: "" });
      }
    } catch (error) {
      console.log("Preview Error:", error.message);
    }
  };

  const handleSubmitReview = async (reportId) => {
    if (!reportId) return;
    if (!adminReview.adminRemarks.trim()) {
      alert("Please add remarks before submitting.");
      return;
    }

    try {
      const payload = {
        reportId: reportId,
        resolutionAction: adminReview.resolutionAction,
        adminRemarks: adminReview.adminRemarks,
      };

      const response = await fetchWithAutoRefresh(
        `${API_URL}/api/admin/handleIssue/handle/submitReport`,
        "POST",
        "application/json",
        JSON.stringify(payload)
      );

      if (response.success) {
        alert("Report Resolved Successfully");
        setActiveReportId(null); // Close form
        fetchComplaints(); // Refresh list to remove resolved item
      } else {
        alert(response.message || "Submission failed");
      }
    } catch (error) {
      console.log("Submit Error:", error.message);
    }
  };

  if (loading) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-slate-800 text-white">
        <h3>Loading Tasks...</h3>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-800 p-8">
      <h1 className="text-3xl text-white font-bold mb-8">Admin Dashboard: Pending Reports</h1>

      {complainInfo.length === 0 ? (
        <div className="text-white text-center">No pending reports found. Good job!</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {complainInfo.map((item) => (
            <div key={item.id} className="bg-slate-700 text-slate-200 rounded-xl shadow-lg p-6 flex flex-col gap-3 border border-slate-600">
              
              {/* Header */}
              <div className="flex justify-between items-center border-b border-slate-600 pb-2">
                <span className="bg-yellow-600 text-xs px-2 py-1 rounded text-white font-bold uppercase">
                  {item.status}
                </span>
                <span className="text-xs text-slate-400">ID: {item.id.slice(-6)}</span>
              </div>

              {/* Content */}
              <div className="space-y-2 text-sm">
                <div>
                  <span className="font-semibold text-cyan-400">Reporter:</span> {item.reportedBy} ({item.reporterEmail})
                </div>
                <div>
                  <span className="font-semibold text-red-400">Suspect:</span> {item.suspectName}
                </div>
                <div>
                  <span className="font-semibold text-yellow-400">Reason:</span> {item.reason}
                </div>
                <div className="bg-slate-800 p-2 rounded text-xs italic">
                  "{item.description}"
                </div>
                
                <div className="mt-2 border-t border-slate-600 pt-2">
                  <p className="font-bold">Note Details:</p>
                  <p>Title: {item.noteTitle}</p>
                  <p>Subject: {item.noteSubject}</p>
                </div>
              </div>

              {/* Actions */}
              <div className="mt-auto pt-4">
                {activeReportId !== item.id ? (
                  <button
                    onClick={() => handleViewPdf(item.id, item.noteUrl)}
                    className="w-full bg-blue-600 hover:bg-blue-500 text-white py-2 rounded transition"
                  >
                    View PDF & Take Action
                  </button>
                ) : (
                  <div className="animate-fade-in bg-slate-800 p-3 rounded-lg border border-blue-500">
                    <label className="block text-xs mb-1">Action:</label>
                    <select
                      className="w-full p-2 mb-2 bg-slate-700 rounded text-white"
                      value={adminReview.resolutionAction}
                      onChange={(e) =>
                        setAdminReview({ ...adminReview, resolutionAction: e.target.value })
                      }
                    >
                      <option value="falseAlarm">False Alarm (Dismiss)</option>
                      <option value="deleteNote">Delete Note (Resolve)</option>
                    </select>

                    <label className="block text-xs mb-1">Remarks (Required):</label>
                    <input
                      type="text"
                      className="w-full p-2 mb-3 bg-slate-700 rounded text-white border border-slate-600 focus:border-blue-500 outline-none"
                      placeholder="e.g. Content is clean..."
                      value={adminReview.adminRemarks}
                      onChange={(e) =>
                        setAdminReview({ ...adminReview, adminRemarks: e.target.value })
                      }
                    />

                    <div className="flex gap-2">
                      <button
                        onClick={() => handleSubmitReview(item.id)}
                        className="flex-1 bg-green-600 hover:bg-green-500 py-1 rounded text-sm font-bold"
                      >
                        Submit
                      </button>
                      <button
                        onClick={() => setActiveReportId(null)}
                        className="flex-1 bg-gray-600 hover:bg-gray-500 py-1 rounded text-sm"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminComplain;