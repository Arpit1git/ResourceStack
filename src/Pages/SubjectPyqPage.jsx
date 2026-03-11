import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { fetchWithAutoRefresh } from '../Utils/FetchWithAuth.jsx';
import { Download, FileText, ExternalLink, Calendar, BookOpen, Eye } from 'lucide-react';

const SubjectPyqPage = () => {
    const { subject, examType, semester } = useParams();
    const [images, setImages] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [subDetail, setSubDetail] = useState({});

     const API_URL = import.meta.env.VITE_API_URL

    useEffect(() => {
        const fetchPyqs = async () => {
            setLoading(true);
            setError(null);
            try {
                // Fetching logic remains exactly the same
                const response = await fetchWithAutoRefresh(`${API_URL}/api/Pyq/?subject=${subject}&semester=${semester}`, 'GET', 'application/json', null);

                if (response.success) {
                   console.log('get file successfully');
                   setImages(response.pyqs || []);
                   setSubDetail(response.subjectDtail);
                } else {
                    console.log("Something Went Error ", response);
                    setError("Failed to load papers.");
                }

                   console.log("response from SubjectPyqPages :", response.pyq);

            } catch (error) {
                console.error("Network Error from PhyPyqPage.jsx: ", error);
                setError("Network error occurred.");
            } finally {
                setLoading(false);
            }
        }

        fetchPyqs();

    }, [subject, semester]); // Dependencies remain the same

    const handleDownload = (id) => {
        window.open(`${API_URL}/api/download/${id}`, "_self");
    };

    return (
        <div className='min-h-screen  from-slate-900 to-cyan-900 p-6 md:p-10 text-slate-100 font-sans'>
            
            {/* --- Header Section --- */}
            <div className="max-w-6xl mx-auto mb-10 border-b border-cyan-700/50 pb-6">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                    <div>
                        <h2 className="text-cyan-400 text-sm font-semibold tracking-wider uppercase mb-1 flex items-center gap-2">
                           <BookOpen size={16} /> Subject Repository
                        </h2>
                     
                        <h1 className="text-3xl md:text-5xl font-bold text-black capitalize tracking-tight">
                            {subDetail?.subjectName || "Loading Subject..."}
                        </h1>
                    </div>

                  
                    <div className="flex gap-3">
                        <span className="px-4 py-2 bg-cyan-900/50 border border-cyan-500/30 rounded-lg text-cyan-200 text-sm font-medium flex items-center gap-2">
                            <Calendar size={16} /> Semester {semester}
                        </span>
                       
                    </div>
                </div>
            </div>

      
            <div className="max-w-6xl mx-auto">
                
              
                {error && (
                    <div className="bg-red-500/10 border border-red-500/50 text-red-200 p-4 rounded-xl mb-6 text-center">
                        {error}
                    </div>
                )}

                {loading ? (
                    /* Loading Spinner */
                    <div className="flex flex-col justify-center items-center h-64 space-y-4">
                        <div className="animate-spin rounded-full h-12 w-12 border-4 border-cyan-500 border-t-transparent"></div>
                        <p className="text-cyan-400 animate-pulse">Fetching Papers...</p>
                    </div>
                ) : (
                    /* Grid Layout */
                    <>
                        {images.length > 0 ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {images.map((pyq) => (
                                    <div 
                                        key={pyq._id} 
                                        className="group bg-white rounded-xl overflow-hidden shadow-lg hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 flex flex-col"
                                    >
                                       
                                        <div className="p-6 flex-1">
                                            <div className="flex items-start justify-between mb-4">
                                                <div className="p-3 bg-cyan-50 rounded-lg text-cyan-600">
                                                    <FileText size={24} />
                                                </div>
                                                <span className="text-xs font-bold text-gray-400 bg-gray-100 px-2 py-1 rounded">
                                                    {pyq.year}
                                                </span>
                                            </div>
                                            
                                            <h3 className="text-lg font-bold text-slate-800 leading-tight mb-2 line-clamp-2">
                                                {pyq.title || "Untitled Document"}
                                            </h3>
                                            <p className="text-sm text-slate-500">
                                                {subDetail?.subjectName} • {pyq.examType}
                                            </p>
                                        </div>

                                      
                                        <div className="bg-slate-50 px-6 py-4 border-t border-slate-100 flex gap-3">
                                            {/* Open Button */}
                                            <a 
                                                href={pyq.fileUrl} 
                                                target="_blank" 
                                                rel="noopener noreferrer"
                                                className="flex-1 flex items-center justify-center gap-2 text-slate-600 bg-white border border-slate-200 py-2 rounded-lg text-sm font-semibold hover:bg-slate-100 hover:text-slate-900 transition-colors"
                                            >
                                                <Eye size={16} /> Preview
                                            </a>

                                            {/* Download Button */}
                                            <button
                                                onClick={() => handleDownload(pyq._id)}
                                                className="flex-1 flex items-center justify-center gap-2 bg-cyan-600 text-white py-2 rounded-lg text-sm font-semibold shadow-md hover:bg-cyan-500 hover:shadow-lg transition-all active:scale-95"
                                            >
                                                <Download size={16} /> Download
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            /* Empty State */
                            <div className="flex flex-col items-center justify-center py-20 bg-slate-800/50 rounded-2xl border border-slate-700 border-dashed">
                                <div className="p-4 bg-slate-700 rounded-full mb-4 opacity-50">
                                    <BookOpen size={48} className="text-slate-400" />
                                </div>
                                <h3 className="text-xl font-semibold text-slate-300">No Papers Found</h3>
                                <p className="text-slate-500 mt-2">We couldn't find any documents for this selection.</p>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}

export default SubjectPyqPage;