import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom"; 
import { fetchWithAutoRefresh } from "../../Utils/FetchWithAuth";
import { BookOpen, FileText } from "lucide-react"; 

const SubjectCard = ({ label, total, semester, onClick, background }) => {
  return (
    <div 
      className="group relative flex flex-col w-full h-full bg-white rounded-2xl shadow-sm hover:shadow-2xl hover:shadow-indigo-500/20 transition-all duration-300 cursor-pointer overflow-hidden border border-slate-100 hover:-translate-y-1"
      onClick={onClick}
    >
      
      {/* 1. HEADER IMAGE / GRADIENT AREA */}
      <div className="h-40 w-full relative overflow-hidden">
         {background ? (
             <>
                <img 
                 src={background} 
                 alt={label}                
                 className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
               />
               <div className="absolute inset-0 bg-black/10 group-hover:bg-black/0 transition-colors duration-300" />
             </>
         ) : (
             // VIBRANT GRADIENT if no image
             <div className="w-full h-full bg-linear-to-br from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center">
                <span className="text-white/30 text-6xl font-black select-none transform group-hover:scale-110 transition-transform duration-500">
                    {label ? label[0].toUpperCase() : "S"}
                </span>
             </div>
         )}
         
         {/* Semester Badge */}
         <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-md px-3 py-1 rounded-full text-xs font-bold text-indigo-600 shadow-sm border border-white/50">
            Sem {semester}
         </div>
      </div>

      {/* 2. CONTENT AREA */}
      <div className="p-5 flex flex-col grow relative">
        
        <div className="w-10 h-1 bg-indigo-500 rounded-full mb-3" />

        <h3 className="text-lg font-bold text-slate-800 leading-tight mb-2 line-clamp-2 group-hover:text-indigo-600 transition-colors">
            {label || "Unknown Subject"}
        </h3>

        <div className="grow"></div>

        {/* 3. FOOTER STATS */}
        <div className="flex items-center justify-between mt-4 pt-4 border-t border-slate-100">
            <div className="flex items-center gap-2 text-slate-500 text-sm font-medium">
                <FileText size={16} className="text-indigo-400" />
                <span>{total || 0} Resources</span>
            </div>
            
            <div className="w-8 h-8 rounded-full bg-indigo-50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-x-[-10px] group-hover:translate-x-0">
                <BookOpen size={16} className="text-indigo-600" />
            </div>
        </div>
      </div>
      
    </div>
  );
};

const LogicPyq = ({ url, doc }) => {
  const navigate = useNavigate();
  const [subjects, setSubjects] = useState([]); 

  useEffect(() => {
      const handleSubjects = async () => {
           try {
            const response = await fetchWithAutoRefresh(url, 'GET', 'application/json', null);

            if(!response.success) {
               console.log("Failed:", response);
               return;
            }
            setSubjects(response.subjects || []);
           } catch (error) {
              console.error("Error:", error);
           }
      }
      handleSubjects();
  }, [url]); 


   function handlePage(sub){
        const id = sub._id || sub.id;
        if(doc === 'Pyq')  navigate(`/Pyq/${id}/${sub.semester}`);
        else if(doc === 'Note') navigate(`/Note/${id}/${sub.semester}`);
   }

  return (
      //  CHANGED: Removed 'bg-slate-50/50' entirely. 
      // Now it's transparent and will use whatever background Layout.jsx provides.
      <div className="w-full min-h-[80vh]">
        <div className="max-w-7xl mx-auto p-6 md:p-10">
            
            {/* Header Section */}
            <div className="mb-8">
                {/*  CHANGED: Text color logic to ensure visibility on both dark/light modes provided by Layout */}
                {/* We use 'text-inherit' or standard tailwind classes that contrast well depending on theme */}
                <h1 className="text-2xl font-bold opacity-90">
                    {doc === 'Pyq' ? 'Previous Year Questions' : 'Study Notes'}
                </h1>
                <p className="opacity-60 mt-1">Select a subject to view materials</p>
            </div>

            {subjects.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                    {subjects.map((sub, index) => (
                    <SubjectCard 
                        key={sub._id || index} 
                        label={sub.subjectName}
                        total={doc === 'Pyq' ? sub.totalPyq : sub.totalNotes} 
                        semester={sub.semester}
                        background={sub.imgUrl} 
                        onClick={() => handlePage(sub)}
                    />
                    ))}
                </div>
            ) : (
                <div className="flex flex-col items-center justify-center mt-20 opacity-0 animate-in fade-in duration-700">
                    <div className="bg-white p-6 rounded-full shadow-lg mb-4 ring-1 ring-slate-100">
                        <BookOpen size={40} className="text-indigo-300" />
                    </div>
                    <h2 className="text-xl font-bold opacity-80">No Subjects Found</h2>
                    <p className="opacity-50 mt-2 text-sm">Please check back later or update filters.</p>
                </div>
            )}
        
        </div>
      </div>
  );
}

export default LogicPyq;