import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { fetchWithAutoRefresh } from '../Utils/FetchWithAuth.jsx';
import { Download, BookOpen, Eye, Star, CircleAlert, X, Check } from 'lucide-react';

const SubjectnotePage = () => {
    
    const { subject, semester } = useParams();
    const [images, setImages] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [subDetail, setSubDetail] = useState({});

    const [visibleRatingIds, setVisibleRatingIds] = useState({}); 
    const [userRatings, setUserRatings] = useState({}); 
    
    
    const [submittedIds, setSubmittedIds] = useState({});

    const [reportStatus, setReportStatus] = useState({});
    const [reportReason, setReportReason] = useState({});

     const API_URL = import.meta.env.VITE_API_URL

    useEffect(() => {
        const fetchnotes = async () => {
            setLoading(true);
            try {
                const response = await fetchWithAutoRefresh(`${API_URL}/api/Note/?subject=${subject}&semester=${semester}`, 'GET', 'application/json', null);

                if (response.success) {
                    const notesData = response.Note || [];
                    setImages(notesData);
                    setSubDetail(response.subjectDtail);

                    // Pre-fill ratings from DB (backend aggregation)
                    const existingRatings = {};

                    notesData.forEach(note => {
                        if (note.currentUserRating) {
                            existingRatings[note._id] = note.currentUserRating;
                        }
                    });
                    
                    setUserRatings(prev => ({ ...prev, ...existingRatings }));
                } else {
                    setError("Failed to load papers.");
                }
            } catch (error) {
                setError("Network error occurred.");
            } finally {
                setLoading(false);
            }
        }
        fetchnotes();
    }, [subject, semester]);

    const handleDownload = (id) => {
        window.open(`${API_URL}/api/download/note/${id}`, "_self");
    };

    const toggleRatingSection = (noteId) => {
        setVisibleRatingIds(prev => ({ ...prev, [noteId]: !prev[noteId] }));
    };

   
    const handleStarClick = (noteId, starValue) => {
        // We do NOT return here. We allow the update.
        // The "Read-Only" view logic (below) handles locking the UI if it's already saved.
        setUserRatings(prev => ({
            ...prev,
            [noteId]: starValue 
        }));
    };

    const handleSubmitRating = async (noteId) => {
        const ratingValue = userRatings[noteId];
        if(!ratingValue) return alert("Please select a star rating first!");
        
        try {
            const response = await fetchWithAutoRefresh(`${API_URL}/api/note/upload/rate`,'POST','application/json',JSON.stringify({ noteId, starValue: ratingValue }));

            if(!response.success){
                if(response.message && response.message.includes("already rated")){
                    alert("You have already rated this note.");
                    // If backend says we rated it, mark it as submitted so UI locks
                    setSubmittedIds(prev => ({ ...prev, [noteId]: true }));
                }
                return null;
            }

            console.log(`Rating submitted: ${ratingValue}`);
            
            
            setSubmittedIds(prev => ({ ...prev, [noteId]: true }));
            toggleRatingSection(noteId);

        } catch (error) {
            console.error(`NETWORK ERROR :${error}`);
             toggleRatingSection(noteId);
        }
    };

   
    const handleReportTogglle = async (noteId)=>{ setReportStatus((prev)=>({...prev,[noteId]:!prev[noteId]})); }
    const handleReportReason =(noteId,value)=>{ setReportReason((prev)=>({...prev,[noteId]:value})); }
    const handleSubmitReport = async (noteId)=>{ 
       const value = reportReason[noteId] || "inappropriate";
       if(!value) return;
       try {
           const response = await fetchWithAutoRefresh(`${API_URL}/api/admin/handleIssue/report/autoAssign`,'POST','application/json',JSON.stringify({noteId,value}))
           if (response && response.success) {
               alert("Your report was submitted successfully.");
               setReportStatus((prev) => ({ ...prev, [noteId]: false }));
           } else {
               alert("Failed to submit report.");
           }
       } catch (error) { console.error("Report Error:",error); }
    }

    return (
        <div className='min-h-screen from-slate-900 to-cyan-900 p-6 md:p-10 text-slate-100 font-sans'>
          
            <div className="max-w-6xl mx-auto mb-10 border-b border-cyan-700/50 pb-6">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                    <div>
                        <h2 className="text-cyan-400 text-sm font-semibold tracking-wider uppercase mb-1 flex items-center gap-2"> <BookOpen size={16} /> Subject Repository </h2>
                        <h1 className="text-3xl md:text-5xl font-bold text-black capitalize "> {subDetail?.subjectName || "Loading Subject..."} </h1>
                    </div>
                </div>
            </div>

            <div className="max-w-6xl mx-auto">
                {loading ? ( <div className="text-center text-cyan-400 animate-pulse">Fetching Papers...</div> ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {images.map((note) => {
                            const isRatingOpen = visibleRatingIds[note._id]; 
                            const currentValue = reportReason[note._id] ||"inappropriate"; 
                            const myRating = userRatings[note._id] || 0;

                            
                            const isAlreadyRated = note.currentUserRating > 0 || submittedIds[note._id];

                            return (
                                <div key={note._id} className="group bg-white rounded-xl overflow-hidden shadow-lg flex flex-col relative">
                                    <div className="p-6 flex-1">
                                        <div className="flex justify-between items-start mb-4">
                                            <div className="flex text-yellow-400">
                                                {[1,2,3,4,5].map(i => <Star key={i} size={14} fill={i <= (note.averageRating || 0) ? "currentColor" : "none"} />)} 
                                            </div>
                                            <button onClick={() => toggleRatingSection(note._id)} className="text-xs font-bold text-cyan-600 hover:text-cyan-800 hover:underline active:scale-95 transition-all"> {isRatingOpen ? "Close" : "Rate"} </button>
                                        </div>

                                        <h3 className="text-lg font-bold text-slate-800 leading-tight mb-2">Unit:  {note.unit || " "}</h3>
                                        <h3 className="text-lg font-bold text-slate-800 leading-tight mb-2">{note.title || "Untitled Document"}</h3>
                                        
                                        {isRatingOpen && (
                                            <div className="mt-4 p-3 bg-slate-50 rounded-lg border border-slate-200 animate-in fade-in slide-in-from-top-2">
                                                
                                                 {/* 🟢 CONDITIONAL VIEW: Read-Only vs Interactive */}
                                                {isAlreadyRated ? (
                                                    <div className="flex items-center justify-between">
                                                        <div>
                                                            <p className="text-xs text-slate-500 font-semibold mb-1">You rated this:</p>
                                                            <div className="flex gap-1">
                                                                {[1, 2, 3, 4, 5].map((star) => (
                                                                    <Star key={star} size={20} fill={star <= myRating ? "#fbbf24" : "transparent"} color={star <= myRating ? "#fbbf24" : "#cbd5e1"} strokeWidth={1.5} />
                                                                ))}
                                                            </div>
                                                        </div>
                                                        <div className="text-right">
                                                           <span className="text-[10px] font-bold text-green-600 bg-green-100 px-2 py-1 rounded-full border border-green-200">Submitted</span>
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <>
                                                        <p className="text-xs text-slate-500 mb-2 font-semibold">Your Rating:</p>
                                                        <div className="flex items-center gap-2">
                                                            <div className="flex">
                                                                {[1, 2, 3, 4, 5].map((starValue) => {
                                                                    const isActive = starValue <= myRating;           
                                                                    return (
                                                                        <button
                                                                            key={starValue}
                                                                            onClick={() => handleStarClick(note._id, starValue)}
                                                                            className="focus:outline-none transition-transform hover:scale-110"
                                                                        >
                                                                            <Star size={22} fill={isActive ? "#fbbf24" : "white"} color={isActive ? "#fbbf24" : "#cbd5e1"} strokeWidth={1.5} />
                                                                        </button>
                                                                    );
                                                                })}
                                                            </div>
                                                            <button onClick={() => handleSubmitRating(note._id)} className="ml-auto bg-cyan-600 text-white text-xs px-3 py-1.5 rounded hover:bg-cyan-700 transition-colors">Submit</button>
                                                        </div>
                                                    </>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                    {/* Footer and Report Overlay remain the same... */}
                                    <div className="bg-slate-50 px-6 py-4 border-t border-slate-100 flex gap-3">
                                        <a href={note.fileUrl} target="_blank" rel="noreferrer" className="flex-1 flex items-center justify-center gap-2 text-slate-600 bg-white border border-slate-200 py-2 rounded-lg text-sm font-semibold hover:bg-slate-100"> <Eye size={16} /> Preview </a>
                                        <button onClick={() => handleDownload(note._id)} className="flex-1 flex items-center justify-center gap-2 bg-cyan-600 text-white py-2 rounded-lg text-sm font-semibold hover:bg-cyan-500"> <Download size={16} /> Download </button>
                                        <button className="flex-1 flex items-center justify-center gap-2 bg-slate-800 text-gray-400 py-2 rounded-lg text-sm font-semibold hover:bg-slate-500" onClick={()=>{handleReportTogglle(note._id)}}> <CircleAlert size={16} color="#cfcece" strokeWidth={1} />Report </button>
                                    </div>
                                    {reportStatus[note._id] && (
                                        <div className="absolute inset-0 bg-slate-900/95 backdrop-blur-sm z-20 flex flex-col items-center justify-center p-6 animate-in fade-in zoom-in-95 duration-200">
                                            <h4 className="text-white font-bold mb-4 flex items-center gap-2"> <CircleAlert className="text-red-500" /> Report Content </h4>
                                            <div className="w-full space-y-3">
                                                <label className="text-xs text-slate-400 uppercase font-bold tracking-wider">Reason</label>
                                                <select className="w-full bg-slate-800 border border-slate-700 text-white rounded-lg p-3 outline-none focus:border-red-500 transition-colors" value={currentValue} onChange={(e) => handleReportReason(note._id, e.target.value)} name="report">
                                                    <option value="inappropriate">Inappropriate Content</option>
                                                    <option value="vulgar">Vulgar / Offensive</option>
                                                    <option value="spam">Spam / Misleading</option>
                                                    <option value="other">Other Issue</option>
                                                </select>
                                                <div className="flex gap-3 pt-2">
                                                    <button onClick={() => handleReportTogglle(note._id)} className="flex-1 py-2 rounded-lg bg-slate-700 text-slate-300 font-semibold hover:bg-slate-600 flex justify-center items-center gap-2"> <X size={16} /> Cancel </button>
                                                    <button onClick={()=>handleSubmitReport(note._id)} className="flex-1 py-2 rounded-lg bg-red-600 text-white font-semibold hover:bg-red-700 flex justify-center items-center gap-2"> <Check size={16} /> Submit </button>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}

export default SubjectnotePage;