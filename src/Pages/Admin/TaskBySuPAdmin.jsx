import  { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { fetchWithAutoRefresh } from '../../Utils/FetchWithAuth';

const TaskBySupAdmin = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const API_URL = import.meta.env.VITE_API_URL;

    // 1. GET DATA FROM NAVIGATION STATE
    const adminDetail = location.state?.adminData;

    // 2. STATE FOR TASKS (Array of objects)
    // We initialize with one empty task so the user has somewhere to type
    const [tasks, setTasks] = useState([
        { title: "", description: "", deadline: "", taskType: "Assignment" }
    ]);
    
    // Safety check: If user comes here directly without searching, go back
    useEffect(() => {
        if (!adminDetail) {
            alert("Please search for an admin first");
            navigate('/search'); // Change to your actual search route path
        }
    }, [adminDetail, navigate]);

    // --- HANDLERS ---

    // Add a new empty task form
    const handleAddTask = () => {
        setTasks([...tasks, { title: "", description: "", deadline: "", taskType: "Assignment" }]);
    };

    // Remove a task form
    const handleRemoveTask = (indexToRemove) => {
        setTasks(tasks.filter((_, index) => index !== indexToRemove));
    };

    // Update specific field in specific task
    const handleInputChange = (index, field, value) => {
        const updatedTasks = [...tasks];
        updatedTasks[index][field] = value;
        setTasks(updatedTasks);
    };

    // Submit to Backend
    const handleSubmit = async (e) => {
        e.preventDefault();
        
        // Loop through all tasks and send them
        for (const task of tasks) {
            try {
                const payload = {
                    id: adminDetail.id,
                    email: adminDetail.email,
                    ...task // spreads title, description, deadline, etc.
                };

                await fetchWithAutoRefresh(
                    `${API_URL}/api/superAdmin/task/SuperAdmin`,
                    "POST",
                    "application/json",
                    JSON.stringify(payload)
                );
            } catch (error) {
                console.error("Failed to assign task", error);
            }
        }
        alert("Tasks Processed");
    };

    if (!adminDetail) return <div>Loading...</div>;

    return (
        <div className="p-6 max-w-2xl mx-auto bg-white shadow-lg rounded-lg mt-10">
            <h2 className="text-2xl font-bold mb-4">Assign Task</h2>

            {/* --- ADMIN INFO (READ ONLY) --- */}
            <div className="flex items-center gap-4 mb-6 p-4 bg-gray-100 rounded">
                <img src={adminDetail.avtar || "https://via.placeholder.com/150"} className="w-12 h-12 rounded-full" />
                <div>
                    <p className="font-bold">{adminDetail.name}</p>
                    <p className="text-gray-600">{adminDetail.email}</p>
                </div>
            </div>

            {/* --- DYNAMIC FORM --- */}
            <form onSubmit={handleSubmit}>
                {tasks.map((task, index) => (
                    <div key={index} className="mb-6 p-4 border border-gray-300 rounded relative">
                        <p className="font-bold mb-2">Task #{index + 1}</p>
                        
                        {/* Title */}
                        <input 
                            className="w-full border p-2 mb-2 rounded"
                            placeholder="Task Title"
                            value={task.title}
                            onChange={(e) => handleInputChange(index, 'title', e.target.value)}
                            required
                        />

                        {/* Description */}
                        <textarea 
                            className="w-full border p-2 mb-2 rounded"
                            placeholder="Description"
                            value={task.description}
                            onChange={(e) => handleInputChange(index, 'description', e.target.value)}
                            required
                        />

                        {/* Deadline */}
                        <input 
                            type="date"
                            className="w-full border p-2 mb-2 rounded"
                            value={task.deadline}
                            onChange={(e) => handleInputChange(index, 'deadline', e.target.value)}
                            required
                        />

                        {/* Remove Button (Only if more than 1 task) */}
                        {tasks.length > 1 && (
                            <button 
                                type="button" 
                                onClick={() => handleRemoveTask(index)}
                                className="text-red-500 text-sm underline"
                            >
                                Remove This Task
                            </button>
                        )}
                    </div>
                ))}

                <div className="flex gap-4">
                    <button 
                        type="button" 
                        onClick={handleAddTask}
                        className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600"
                    >
                        + Add Another Task
                    </button>

                    <button 
                        type="submit"
                        className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                    >
                        Send All Tasks
                    </button>
                </div>
            </form>
        </div>
    );
}

export default TaskBySupAdmin;