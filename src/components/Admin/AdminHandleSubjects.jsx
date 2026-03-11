import React, { useState } from 'react';
import { fetchWithAutoRefresh } from '../../Utils/FetchWithAuth.jsx';
import { Plus, Trash2, UploadCloud } from 'lucide-react'; 

const AdminHandleSubjects = () => {
    
    const [formData, setFormData] = useState({
        course: 'B.Tech',
        semester: '1', 
        branch: 'CSE',
       
        subjects: [
            { name: '', code: '', img: '' } 
        ]
    });

    const [loading, setLoading] = useState(false);

    const handleBasicChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value }); 
    };

    const handleSubjectChange = (index, field, value) => {
        const updatedSubjects = [...formData.subjects];
        updatedSubjects[index][field] = value;
        setFormData({ ...formData, subjects: updatedSubjects });
    };

    const addSubjectRow = () => {
        setFormData({
            ...formData,
            subjects: [...formData.subjects, { name: '', code: '', img: '' }]
        });
    };

    const removeSubjectRow = (index) => {
        const updatedSubjects = formData.subjects.filter((_, i) => i !== index);
        setFormData({ ...formData, subjects: updatedSubjects });
    };


     const API_URL = import.meta.env.VITE_API_URL

    const handleSubmit = async () => {
        setLoading(true);
        try {
            const payload = {
                ...formData,
                semester: Number(formData.semester),
                subjects: formData.subjects.filter(sub => sub.name && sub.code)
            };

            const response = await fetchWithAutoRefresh(
                `${API_URL}/api/create/subject`,
                'POST',
                'application/json',
                JSON.stringify(payload)
            );

            if (response.success) {
                alert("All Subjects Created Successfully!");
                setFormData({ ...formData, subjects: [{ name: '', code: '', img: '' }] });
            } else {
                alert("Upload Failed: " + (response.message || "Unknown error"));
            }

        } catch (error) {
            console.error("Error submitting form:", error);
            alert("Network Error");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 p-8 flex flex-col items-center">
            
            <div className="w-full max-w-4xl bg-white rounded-2xl shadow-xl p-8 border border-gray-100">
                
                <h1 className="text-3xl font-bold text-gray-800 mb-8 flex items-center gap-3">
                    <UploadCloud className="text-blue-600" size={32} />
                    Upload Subjects (Batch)
                </h1>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8 p-6 bg-blue-50 rounded-xl border border-blue-100">
                    
                    <div className="flex flex-col gap-2">
                        <label className="font-semibold text-gray-700">Course</label>
                        <select 
                            name="course" 
                            value={formData.course} 
                            onChange={handleBasicChange}
                            // Added text-gray-700 here
                            className="p-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 outline-none text-gray-700 bg-white"
                        >
                            <option value="B.Tech">B.Tech</option>
                            <option value="M.Tech">M.Tech</option>
                            <option value="MBA">MBA</option>
                        </select>
                    </div>

                    <div className="flex flex-col gap-2">
                        <label className="font-semibold text-gray-700">Branch</label>
                        <select 
                            name="branch" 
                            value={formData.branch} 
                            onChange={handleBasicChange}
                            // Added text-gray-700 here
                            className="p-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 outline-none text-gray-700 bg-white"
                        >
                            <option value="CSE">CSE</option>
                            <option value="IT">IT</option>
                            <option value="ECE">ECE</option>
                            <option value="ME">Mechanical</option>
                            <option value="CE">Civil</option>
                            <option value="EE">Electrical</option>
                        </select>
                    </div>

                    <div className="flex flex-col gap-2">
                        <label className="font-semibold text-gray-700">Semester</label>
                        <select 
                            name="semester" 
                            value={formData.semester} 
                            onChange={handleBasicChange}
                            // Added text-gray-700 here
                            className="p-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 outline-none text-gray-700 bg-white"
                        >
                            {[1, 2, 3, 4, 5, 6, 7, 8].map(num => (
                                <option key={num} value={num}>{num}</option>
                            ))}
                        </select>
                    </div>
                                       
                </div>

                {/* --- SECTION 2: DYNAMIC SUBJECT LIST --- */}
                <div className="flex flex-col gap-4">
                    <h2 className="text-xl font-semibold text-gray-700 mb-2">Subject List</h2>
                    
                    {formData.subjects.map((subject, index) => (
                        <div key={index} className="flex flex-col md:flex-row gap-4 items-start md:items-center bg-gray-50 p-4 rounded-xl border border-gray-200 animate-in fade-in slide-in-from-bottom-2 duration-300">
                            
                            <span className="bg-gray-200 text-gray-600 font-bold w-8 h-8 flex items-center justify-center rounded-full shrink-0">
                                {index + 1}
                            </span>

                           
                            <input 
                                type="text"
                                placeholder="Subject Name (e.g. Data Structure)"
                                value={subject.name}
                                onChange={(e) => handleSubjectChange(index, 'name', e.target.value)}
                                className="flex-1 p-3 rounded-lg border border-gray-300 focus:border-blue-500 outline-none w-full placeholder-gray-500 text-black"
                            />

                            {/* Subject Code - placeholder-gray-500 and text-black */}
                            <input 
                                type="text"
                                placeholder="Code (e.g. KCS-301)"
                                value={subject.code}
                                onChange={(e) => handleSubjectChange(index, 'code', e.target.value)}
                                className="w-full md:w-40 p-3 rounded-lg border border-gray-300 focus:border-blue-500 outline-none placeholder-gray-500 text-black"
                            />

                            {/* Image URL - placeholder-gray-500 and text-black */}
                            <input 
                                type="text"
                                placeholder="Img URL (Optional)"
                                value={subject.img}
                                onChange={(e) => handleSubjectChange(index, 'img', e.target.value)}
                                className="w-full md:w-48 p-3 rounded-lg border border-gray-300 focus:border-blue-500 outline-none placeholder-gray-500 text-black"
                            />

                            {formData.subjects.length > 1 && (
                                <button 
                                    onClick={() => removeSubjectRow(index)}
                                    className="p-3 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                >
                                    <Trash2 size={20} />
                                </button>
                            )}
                        </div>
                    ))}
                </div>

                <div className="mt-8 flex gap-4">
                    <button 
                        onClick={addSubjectRow}
                        className="flex items-center gap-2 px-6 py-3 bg-gray-800 text-white rounded-xl hover:bg-gray-700 transition-transform active:scale-95 font-medium"
                    >
                        <Plus size={20} /> Add Subject
                    </button>

                    <button 
                        onClick={handleSubmit}
                        disabled={loading}
                        className={`flex-1 flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-bold text-white transition-all 
                        ${loading ? 'bg-blue-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-500 active:scale-95 shadow-lg shadow-blue-200'}`}
                    >
                        {loading ? 'Uploading...' : 'Submit All Subjects'}
                    </button>
                </div>

            </div>
        </div>
    );
};

export default AdminHandleSubjects;