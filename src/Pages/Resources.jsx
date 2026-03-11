import { useState } from 'react';
import { Search, Loader2, Download, Star, Eye, CircleAlert, X, Check } from 'lucide-react';
import { fetchWithAutoRefresh } from "../Utils/FetchWithAuth.jsx";

const courseData = {
  "B.Tech": {
    "CSE": {
      "1": ["Mathematics-I", "Physics", "Basic Electrical Engineering", "Engineering Graphics"],
      "2": ["Math", "Chemistry", "C Programming", "English"],
      "3": ["Data Structures", "Digital Logic Design", "Object Oriented Programming"],
      "4": ["Design and Analysis of Algorithms", "Computer Organization", "Operating Systems"],
      "5": ["Database Management Systems", "Computer Networks", "Theory of Computation"],
      "6": ["Compiler Design", "Artificial Intelligence", "Web Technologies"],
      "7": ["Cryptography", "Cloud Computing", "Data Science"],
      "8": ["Big Data Analytics", "Cyber Security", "Project Management"]
    },
    "EEE": {
      "1": ["Mathematics-I", "Physics", "Basic Electrical Engineering", "Engineering Graphics"],
      "2": ["Mathematics-II", "Chemistry", "C Programming", "English"],
      "5": ["Control Systems", "Power Electronics", "Microprocessors"]
    },
    "Mechanical": {
      "1": ["Mathematics-I", "Physics", "Basic Electrical Engineering", "Engineering Graphics"],
      "2": ["Mathematics-II", "Chemistry", "C Programming", "English"],
      "5": ["Dynamics of Machinery", "Heat Transfer", "Machine Design-I"]
    }
  },
  "MCA": {
    "General": {
      "1": ["Discrete Math", "Computer Organization", "Java Programming"],
      "2": ["Data Structures", "Web Technologies", "Software Engineering"]
    }
  }
};

const API_URL = import.meta.env.VITE_API_URL;

const SearchNote = () => {
    // --- 1. SEARCH STATE ---
    const [selectedCourse, setSelectedCourse] = useState("");
    const [selectedBranch, setSelectedBranch] = useState(""); 
    const [selectedSemester, setSelectedSemester] = useState("");
    const [selectedSubject, setSelectedSubject] = useState("");
    const [resourceType, setResourceType] = useState("Note");
    
    const [hasSearched, setHasSearched] = useState(false);
    const [loading, setLoading] = useState(false);
    const [resources, setResources] = useState([]);

    // --- 2. RATING & REPORT STATE ---
    const [visibleRatingIds, setVisibleRatingIds] = useState({}); 
    const [userRatings, setUserRatings] = useState({}); 
    const [submittedIds, setSubmittedIds] = useState({});
    const [reportStatus, setReportStatus] = useState({});
    const [reportReason, setReportReason] = useState({});

    // Cascading Logic
    const availableBranches = selectedCourse ? Object.keys(courseData[selectedCourse]) : [];
    const availableSemesters = (selectedCourse && selectedBranch) ? Object.keys(courseData[selectedCourse][selectedBranch]) : [];
    const availableSubjects = (selectedCourse && selectedBranch && selectedSemester) ? courseData[selectedCourse][selectedBranch][selectedSemester] : [];

    // Search Handlers
    const handleCourseChange = (e) => {
        setSelectedCourse(e.target.value);
        setSelectedBranch(""); setSelectedSemester(""); setSelectedSubject("");
        setHasSearched(false);
    };

    const handleBranchChange = (e) => {
        setSelectedBranch(e.target.value);
        setSelectedSemester(""); setSelectedSubject("");
        setHasSearched(false);
    }

    const handleSemesterChange = (e) => {
        setSelectedSemester(e.target.value);
        setSelectedSubject(""); 
        setHasSearched(false);
    };

    const handleSearch = async () => {
        setHasSearched(true);
        setLoading(true);
        setResources([]); 

        try {
            const res = await fetchWithAutoRefresh(`${API_URL}/api/res`, 'POST', 'application/json', JSON.stringify({  
                course: selectedCourse,
                branch: selectedBranch, 
                semester: selectedSemester,
                subjectName: selectedSubject,
                resourceType: resourceType
            }));

            if (res.success) {
                const fetchedData = res?.notes || res?.pyqs || [];
                setResources(fetchedData);

                // Extract existing ratings
                const existingRatings = {};
                fetchedData.forEach(item => {
                    if (item.currentUserRating) {
                        existingRatings[item._id] = item.currentUserRating;
                    }
                });
                setUserRatings(prev => ({ ...prev, ...existingRatings }));

            } else {
                alert(res.message || "No resources found.");
            }
        } catch (error) {
            console.error("Search failed:", error);
            alert("Something went wrong while fetching resources.");
        } finally {
            setLoading(false);
        }
    };

    // --- 3. DOWNLOAD HANDLER ---
    const handleDownload = (id) => {
        window.open(`${API_URL}/api/download/${resourceType === 'Note' ? 'note' : 'pyq'}/${id}`, "_self");
    };

    // --- 4. RATING HANDLERS ---
    const toggleRatingSection = (id) => {
        setVisibleRatingIds(prev => ({ ...prev, [id]: !prev[id] }));
    };

    const handleStarClick = (id, starValue) => {
        setUserRatings(prev => ({ ...prev, [id]: starValue }));
    };

    const handleSubmitRating = async (id) => {
        const ratingValue = userRatings[id];
        if(!ratingValue) return alert("Please select a star rating first!");
        
        try {
            const response = await fetchWithAutoRefresh(`${API_URL}/api/note/upload/rate`,'POST','application/json',JSON.stringify({ noteId: id, starValue: ratingValue }));

            if(!response.success){
                if(response.message && response.message.includes("already rated")){
                    alert("You have already rated this note.");
                    setSubmittedIds(prev => ({ ...prev, [id]: true }));
                }
                return null;
            }

            setSubmittedIds(prev => ({ ...prev, [id]: true }));
            toggleRatingSection(id);
        } catch (error) {
            console.error(`NETWORK ERROR :${error}`);
            toggleRatingSection(id);
        }
    };

    // --- 5. REPORT HANDLERS ---
    const handleReportTogglle = (id) => { setReportStatus(prev => ({...prev, [id]: !prev[id]})); };
    const handleReportReason = (id, value) => { setReportReason(prev => ({...prev, [id]: value})); };
    
    const handleSubmitReport = async (id) => { 
       const value = reportReason[id] || "inappropriate";
       if(!value) return;
       try {
           // 🟢 UPDATED: Send the exact payload the backend expects now!
           const payload = {
               resourceId: id,
               resourceType: resourceType, // This state is already "Note" or "Pyq"
               value: value
           };

           const response = await fetchWithAutoRefresh(
               `${API_URL}/api/admin/handleIssue/report/autoAssign`,
               'POST',
               'application/json',
               JSON.stringify(payload)
           );
           
           if (response && response.success) {
               alert("Your report was submitted successfully.");
               setReportStatus(prev => ({ ...prev, [id]: false }));
           } else {
               alert(response?.message || "Failed to submit report.");
           }
       } catch (error) { 
           console.error("Report Error:", error); 
       }
    }

    return (
        <div className="min-h-screen w-full bg-transparent p-4 md:p-8 flex flex-col items-center">
            
            {/* --- FILTER BAR --- */}
            <div className="w-full max-w-7xl bg-transparent rounded-2xl shadow-2xl border border-slate-800 p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4 z-10">
                <div className="w-full">
                    <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider ml-1 mb-1.5 block">Course</label>
                    <select className="w-full p-3 bg-slate-800 border border-slate-700 rounded-xl text-sm text-slate-200 outline-none focus:ring-2 focus:ring-indigo-500 transition-all cursor-pointer" value={selectedCourse} onChange={handleCourseChange}>
                        <option value="">Select Course...</option>
                        {Object.keys(courseData).map(course => <option key={course} value={course}>{course}</option>)}
                    </select>
                </div>
                <div className="w-full">
                    <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider ml-1 mb-1.5 block">Branch</label>
                    <select className="w-full p-3 bg-slate-800 border border-slate-700 rounded-xl text-sm text-slate-200 outline-none focus:ring-2 focus:ring-indigo-500 transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer" value={selectedBranch} onChange={handleBranchChange} disabled={!selectedCourse}>
                        <option value="">Select Branch...</option>
                        {availableBranches.map(branch => <option key={branch} value={branch}>{branch}</option>)}
                    </select>
                </div>
                <div className="w-full">
                    <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider ml-1 mb-1.5 block">Semester</label>
                    <select className="w-full p-3 bg-slate-800 border border-slate-700 rounded-xl text-sm text-slate-200 outline-none focus:ring-2 focus:ring-indigo-500 transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer" value={selectedSemester} onChange={handleSemesterChange} disabled={!selectedBranch}>
                        <option value="">Select Sem...</option>
                        {availableSemesters.map(sem => <option key={sem} value={sem}>Sem {sem}</option>)}
                    </select>
                </div>
                <div className="w-full">
                    <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider ml-1 mb-1.5 block">Subject</label>
                    <select className="w-full p-3 bg-slate-800 border border-slate-700 rounded-xl text-sm text-slate-200 outline-none focus:ring-2 focus:ring-indigo-500 transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer" value={selectedSubject} onChange={(e) => setSelectedSubject(e.target.value)} disabled={!selectedSemester}>
                        <option value="">Select Subject...</option>
                        {availableSubjects.map(sub => <option key={sub} value={sub}>{sub}</option>)}
                    </select>
                </div>
                <div className="w-full">
                    <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider ml-1 mb-1.5 block">Type</label>
                    <select className="w-full p-3 bg-slate-800 border border-slate-700 rounded-xl text-sm text-slate-200 outline-none focus:ring-2 focus:ring-indigo-500 transition-all cursor-pointer" value={resourceType} onChange={(e) => setResourceType(e.target.value)}>
                        <option value="Note">Note</option>
                        <option value="Pyq">PYQ</option>
                    </select>
                </div>
                <div className="w-full flex items-end">
                    <button className="w-full h-[46px] bg-linear-to-r from-indigo-500 to-purple-600 text-white font-semibold text-sm rounded-xl hover:from-indigo-400 hover:to-purple-500 hover:shadow-lg transition-all duration-300 disabled:opacity-50 flex items-center justify-center gap-2" disabled={!selectedCourse || !selectedBranch || !selectedSemester || !selectedSubject || loading} onClick={handleSearch}>
                        {loading ? <Loader2 size={18} className="animate-spin" /> : <Search size={18} />}
                        <span>{loading ? "Searching..." : "Search"}</span>
                    </button>
                </div>
            </div>

            {/* --- RESULTS AREA --- */}
            <div className="w-full max-w-7xl mt-8 flex-1">
                {hasSearched && !loading && (
                    <div>
                        <div className="mb-6 flex items-center justify-between border-b pb-3 border-gray-500">
                            <h3 className="text-xl font-bold text-gray-800">
                                Results for <span className="text-indigo-600">{selectedSubject}</span>
                            </h3>
                            <span className="text-sm font-medium px-3 py-1 bg-indigo-50 text-indigo-600 rounded-full">{resourceType}</span>
                        </div>
                        
                        {resources.length > 0 ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                                {resources.map((item) => {
                                    // Local Constants for this specific card
                                    const isRatingOpen = visibleRatingIds[item._id];
                                    const currentValue = reportReason[item._id] || "inappropriate"; 
                                    const myRating = userRatings[item._id] || 0;
                                    const isAlreadyRated = item.currentUserRating > 0 || submittedIds[item._id];

                                    return (
                                        <div key={item._id} className="relative bg-white p-5 rounded-2xl shadow-sm border border-gray-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between gap-4 overflow-hidden">
                                            
                                            {/* Top Header & Rating Toggle */}
                                            <div className="flex justify-between items-start">
                                                <div className="flex items-center gap-4">
                                                    <div className="p-3.5 bg-indigo-50 text-indigo-600 rounded-xl">
                                                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z"></path></svg>
                                                    </div>
                                                    <div>
                                                        <h4 className="font-bold text-gray-800 line-clamp-1">{item.title || `${resourceType} Material`}</h4>
                                                        <div className="flex items-center gap-2 text-xs font-medium text-gray-400 mt-1">
                                                            {item.averageRating !== undefined && (
                                                                <span className="flex items-center text-yellow-500">
                                                                    <Star size={12} fill="currentColor" className="mr-1" />
                                                                    {item.averageRating.toFixed(1)}
                                                                </span>
                                                            )}
                                                            <span>PDF Document</span>
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* ONLY show Rate button if it's Note */}
                                                {resourceType === 'Note' && (
                                                    <button onClick={() => toggleRatingSection(item._id)} className="text-xs font-bold text-cyan-600 hover:text-cyan-800 hover:underline active:scale-95 transition-all mt-1"> 
                                                        {isRatingOpen ? "Close" : "Rate"} 
                                                    </button>
                                                )}
                                            </div>

                                            {/* Expandable Rating Section (Only for Note) */}
                                            {resourceType === 'Note' && isRatingOpen && (
                                                <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 animate-in fade-in slide-in-from-top-2">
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
                                                            <div className="flex items-center justify-between gap-2">
                                                                <div className="flex">
                                                                    {[1, 2, 3, 4, 5].map((starValue) => {
                                                                        const isActive = starValue <= myRating;           
                                                                        return (
                                                                            <button key={starValue} onClick={() => handleStarClick(item._id, starValue)} className="focus:outline-none transition-transform hover:scale-110">
                                                                                <Star size={22} fill={isActive ? "#fbbf24" : "white"} color={isActive ? "#fbbf24" : "#cbd5e1"} strokeWidth={1.5} />
                                                                            </button>
                                                                        );
                                                                    })}
                                                                </div>
                                                                <button onClick={() => handleSubmitRating(item._id)} className="bg-cyan-600 text-white text-xs font-bold px-4 py-2 rounded-lg hover:bg-cyan-700 transition-colors shadow-sm">Submit</button>
                                                            </div>
                                                        </>
                                                    )}
                                                </div>
                                            )}

                                            {/* Action Buttons */}
                                            <div className="mt-2 pt-4 border-t border-slate-100 flex gap-2">
                                                <a 
                                                    href={item.fileUrl || "#"} 
                                                    target="_blank" rel="noopener noreferrer"
                                                    className="flex-1 flex items-center justify-center gap-1.5 text-slate-600 bg-white border border-slate-200 py-2 rounded-lg text-xs lg:text-sm font-semibold hover:bg-slate-100 transition-colors"
                                                >
                                                    <Eye size={16} /> Preview
                                                </a>
                                                <button
                                                    onClick={() => handleDownload(item._id)}
                                                    className="flex-1 flex items-center justify-center gap-1.5 bg-cyan-600 text-white py-2 rounded-lg text-xs lg:text-sm font-semibold shadow-sm hover:bg-cyan-500 transition-colors"
                                                >
                                                    <Download size={16} /> Download
                                                </button>
                                                {/* Report Button is available for ALL resource types */}
                                                <button 
                                                    onClick={() => handleReportTogglle(item._id)} 
                                                    className="px-3 lg:px-4 flex items-center justify-center gap-1.5 bg-slate-100 text-slate-500 py-2 rounded-lg text-xs lg:text-sm font-semibold hover:bg-slate-200 hover:text-slate-700 transition-colors"
                                                >
                                                    <CircleAlert size={16} strokeWidth={2} /> Report 
                                                </button>
                                            </div>

                                            {/* Overlay for Reporting */}
                                            {reportStatus[item._id] && (
                                                <div className="absolute inset-0 bg-slate-900/95 backdrop-blur-sm z-20 flex flex-col items-center justify-center p-6 animate-in fade-in zoom-in-95 duration-200">
                                                    <h4 className="text-white font-bold mb-4 flex items-center gap-2"> <CircleAlert className="text-red-500" /> Report Content </h4>
                                                    <div className="w-full space-y-3">
                                                        <label className="text-xs text-slate-400 uppercase font-bold tracking-wider">Reason</label>
                                                        <select className="w-full bg-slate-800 border border-slate-700 text-white rounded-lg p-3 outline-none focus:border-red-500 transition-colors" value={currentValue} onChange={(e) => handleReportReason(item._id, e.target.value)}>
                                                            <option value="inappropriate">Inappropriate Content</option>
                                                            <option value="vulgar">Vulgar / Offensive</option>
                                                            <option value="spam">Spam / Misleading</option>
                                                            <option value="other">Other Issue</option>
                                                        </select>
                                                        <div className="flex gap-3 pt-2">
                                                            <button onClick={() => handleReportTogglle(item._id)} className="flex-1 py-2.5 rounded-lg bg-slate-700 text-slate-300 font-semibold hover:bg-slate-600 flex justify-center items-center gap-2"> <X size={16} /> Cancel </button>
                                                            <button onClick={() => handleSubmitReport(item._id)} className="flex-1 py-2.5 rounded-lg bg-red-600 text-white font-semibold hover:bg-red-700 flex justify-center items-center gap-2"> <Check size={16} /> Submit </button>
                                                        </div>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        ) : (
                            <div className="w-full py-16 flex flex-col items-center justify-center text-gray-400">
                                <Search size={48} className="mb-4 opacity-20" />
                                <p className="text-lg font-medium text-gray-500">No {resourceType} found.</p>
                                <p className="text-sm mt-1">Try a different semester or subject.</p>
                            </div>
                        )}
                    </div>
                )}
                
                {!hasSearched && !loading && (
                    <div className="w-full h-64 flex flex-col items-center justify-center text-gray-400 mt-10">
                        <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-6">
                            <Search size={32} className="text-gray-300" />
                        </div>
                        <p className="text-lg font-medium text-gray-500">Select course, branch, semester, and subject</p>
                        <p className="text-sm text-gray-400 mt-1">To instantly find your study materials.</p>
                    </div>
                )}
            </div>
        </div>
    );
}

export default SearchNote;