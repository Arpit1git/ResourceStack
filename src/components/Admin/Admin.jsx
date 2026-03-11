import { useState } from "react";
import { fetchWithAutoRefresh } from '../../Utils/FetchWithAuth'; 
import { UploadCloud, FileText, Image as ImageIcon, BookOpen, Clock, Tag } from 'lucide-react';

export const Admin = () => { 
  
  const [files, setFiles] = useState([]); 
  const [disableButton, setDisableButton] = useState(false);

  const [details, setDetails] = useState({
      subject: 'Physics',
      title: '',
      year: new Date().getFullYear(),
      category: 'pyq', // Default to pyq
      semester: 1,
      examType: 'End-Sem',
      fileType: 'image',
      unit: 1,           
      description: ''    
  });

   const API_URL = import.meta.env.VITE_API_URL

   const handleUpload = async (e) => {
      e.preventDefault(); 

      if (files.length === 0) {
        alert("Please select at least one file.");
        return;
      }

      const formData = new FormData();

      // Append Files
      for (let i = 0; i < files.length; i++) {
          formData.append('files', files[i]);
      }

      // Append Common Fields
        formData.append('category', details.category);
        formData.append('subject', details.subject);
        formData.append('title', details.title);
        formData.append('fileType', details.fileType);
        formData.append('semester', details.semester);

      // Append Specific Fields based on Category
      if (details.category === 'pyq') {
          formData.append('year', details.year);
          formData.append('examType', details.examType);
      } else {
          // It's a Note
          formData.append('unit', details.unit);
          formData.append('description', details.description);
      }
    
      setDisableButton(true); 

      try {
        const response = await fetchWithAutoRefresh(`${API_URL}/api/uploadData`, 'POST', null, formData);
         
        if (response.success) {
            alert("Uploaded & Saved to DB!");
            setFiles([]); 
            setDetails({ ...details, title: '', description: '' }); 
        } else {
            alert("Upload Failed: " + response.message);
        }
      } catch (error) {
          console.error("Upload Error:", error);
          alert("Server Error");
      } finally {
          setDisableButton(false); 
      }
  };

  const handleFileChange = (e) => {
      setFiles(Array.from(e.target.files));
  };

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-4 sm:px-6 lg:px-8 flex justify-center">
      <div className="max-w-3xl w-full bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100 h-fit">
        
        {/* HEADER SECTION */}
        <div className="bg-slate-900 px-8 py-6 text-white text-center relative overflow-hidden">
             <div className="absolute opacity-10 -right-4 -top-4">
                <BookOpen size={100} />
             </div>
             <h1 className="text-2xl font-bold tracking-wide relative z-10">Study Material Upload</h1>
             <p className="text-slate-400 text-sm mt-2 relative z-10">Add new PYQs or Class Notes to the database</p>
        </div>

        <form onSubmit={handleUpload} className="p-8">
          
          {/* 1. THE MAIN TOGGLE SWITCH */}
          <div className="flex bg-slate-100 p-1.5 rounded-xl mb-8 w-full max-w-md mx-auto relative">
            <button
              type="button"
              onClick={() => setDetails({...details, category: 'pyq'})}
              className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-lg text-sm font-semibold transition-all duration-300 z-10 ${
                details.category === 'pyq' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              <FileText size={18} /> Question Papers (PYQ)
            </button>
            <button
              type="button"
              onClick={() => setDetails({...details, category: 'note'})}
              className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-lg text-sm font-semibold transition-all duration-300 z-10 ${
                details.category === 'note' ? 'bg-white text-green-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              <BookOpen size={18} /> Class Notes
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            
            {/* COMMON FIELDS */}
            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                  <BookOpen size={16} className="text-gray-400"/> Subject
              </label>
              <select 
                className="w-full border border-gray-300 px-4 py-2.5 rounded-lg bg-gray-50 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                value={details.subject}
                onChange={e => setDetails({...details, subject: e.target.value})}
              >
                <option value="Physics">Physics</option>
                <option value="Math">Math</option>
                <option value="Chemistry">Chemistry</option>
                <option value="DataStructure">Data Structure</option>
                <option value="C_programming">C Programming</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                 <Tag size={16} className="text-gray-400"/> Title
              </label>
              <input 
                type="text" 
                required
                placeholder="e.g. Newton's Laws"
                className="w-full border border-gray-300 px-4 py-2.5 rounded-lg bg-gray-50 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                value={details.title}
                onChange={e => setDetails({...details, title: e.target.value})}
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-700">Semester</label>
              <input 
                type="number" 
                min="1"
                max="8"
                className="w-full border border-gray-300 px-4 py-2.5 rounded-lg bg-gray-50 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                value={details.semester}
                onChange={e => setDetails({...details, semester: e.target.value})}
              />
            </div>

            {/* CONDITIONAL RENDERING BASED ON TOGGLE */}
            {details.category === 'pyq' ? (
                <>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                        <Clock size={16} className="text-blue-500"/> Year
                    </label>
                    <input 
                      type="number" 
                      className="w-full border border-blue-200 px-4 py-2.5 rounded-lg bg-blue-50/50 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                      value={details.year}
                      onChange={e => setDetails({...details, year: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-gray-700">Exam Type</label>
                    <select 
                        className="w-full border border-blue-200 px-4 py-2.5 rounded-lg bg-blue-50/50 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                        value={details.examType}
                        onChange={e => setDetails({...details, examType: e.target.value})}
                    >
                        <option value="End-Sem">End-Sem</option>
                        <option value="Mid-Sem">Mid-Sem</option>
                    </select>
                  </div>
                </>
            ) : (
                <>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                       <FileText size={16} className="text-green-500"/> Unit Number
                    </label>
                    <input 
                        type="number" 
                        placeholder="e.g. 1"
                        className="w-full border border-green-200 px-4 py-2.5 rounded-lg bg-green-50/50 focus:ring-2 focus:ring-green-500 outline-none transition-all"
                        value={details.unit}
                        onChange={e => setDetails({...details, unit: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2 md:col-span-2">
                    <label className="text-sm font-semibold text-gray-700">Short Description</label>
                    <textarea 
                        placeholder="Add a brief description of the notes..."
                        className="w-full border border-green-200 px-4 py-2.5 rounded-lg bg-green-50/50 focus:ring-2 focus:ring-green-500 outline-none transition-all resize-none h-20"
                        value={details.description}
                        onChange={e => setDetails({...details, description: e.target.value})}
                    />
                  </div>
                </>
            )}
          </div>

          <hr className="mb-8 border-gray-100" />

          {/* FILE UPLOAD SECTION */}
          <div className="mb-8">
            <div className="flex justify-between items-end mb-3">
               <label className="text-sm font-semibold text-gray-700">Upload File(s)</label>
               <select
                  className="border border-gray-300 text-sm px-3 py-1.5 rounded-md bg-white shadow-sm outline-none"
                  value={details.fileType}
                  onChange={e => setDetails({...details, fileType: e.target.value})}
                >
                  <option value="image">Format: Images</option>
                  <option value="pdf">Format: PDF Document</option>
                </select>
            </div>

            {/* DRAG & DROP UI CONTAINER */}
            <div className="relative border-2 border-dashed border-gray-300 rounded-xl p-10 flex flex-col items-center justify-center bg-gray-50 hover:bg-slate-50 hover:border-blue-400 transition-colors cursor-pointer group">
                <input 
                  type="file" 
                  multiple
                  accept={details.fileType === 'pdf' ? "application/pdf" : "image/png, image/jpeg, image/gif"}
                  onChange={handleFileChange}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                />
                
                <div className="bg-white p-4 rounded-full shadow-sm mb-4 group-hover:scale-110 transition-transform duration-300">
                    {details.fileType === 'pdf' ? (
                        <FileText size={32} className="text-red-500" />
                    ) : (
                        <ImageIcon size={32} className="text-blue-500" />
                    )}
                </div>
                
                <p className="text-gray-700 font-medium mb-1">Click or drag files here to upload</p>
                <p className="text-gray-400 text-sm mb-4">
                   {details.fileType === 'pdf' ? 'Supports .PDF only' : 'Supports .PNG, .JPG, .GIF'}
                </p>

                {/* Show selected files count */}
                {files.length > 0 && (
                    <div className="bg-blue-100 text-blue-700 px-4 py-1.5 rounded-full text-sm font-semibold flex items-center gap-2">
                        {/* <Check size={16} /> {files.length} file(s) selected */}
                    </div>
                )}
            </div>
          </div>

          {/* SUBMIT BUTTON */}
          <button 
             type="submit" 
             disabled={disableButton}
             className={`w-full flex items-center justify-center gap-2 py-3.5 rounded-xl font-bold text-white shadow-md transition-all ${
               disableButton 
                 ? 'bg-slate-400 cursor-not-allowed' 
                 : 'bg-slate-900 hover:bg-slate-800 hover:shadow-lg active:scale-[0.98]'
             }`}
          >
             <UploadCloud size={20} />
             {disableButton ? 'Uploading to Database...' : 'Upload Material'}
          </button>

        </form>
      </div>
    </div>
  );
};