import { fetchWithAutoRefresh } from '../../Utils/FetchWithAuth.jsx';
import { useEffect, useState } from "react"
import { Pencil, Trash2, Check, Circle, CheckCircle2, Plus } from 'lucide-react';

const Todo = ({ currentTheme }) => {

    const isDark = currentTheme === 'gray';

    // 🟢 UPDATED: Theme Colors
    const containerClass = isDark ? 'text-slate-200' : 'text-slate-800';
    const cardBg = isDark ? 'bg-slate-800/50 hover:bg-slate-800' : 'bg-white hover:bg-slate-50';
    const inputBg = isDark ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200 text-slate-800';
    const placeholderColor = isDark ? 'placeholder:text-slate-500' : 'placeholder:text-slate-400';

    const [text, settext] = useState('');
    const [addTask, setAddTask] = useState([])
    const [editId, setEditId] = useState(null)
    const [editedText, setEditedText] = useState('')

     const API_URL = import.meta.env.VITE_API_URL;

    // --- API FUNCTIONS (Kept Logic Same, Cleaned up Console Logs) ---

    const createTodo = async (topic) => {
        try {
            const response = await fetchWithAutoRefresh(`${API_URL}/api/create/todo`, 'POST', 'application/json', JSON.stringify({ topic: topic }));
            if (response.success) {
                const { topic, isCompleted, _id } = response._doc;
                setAddTask(prev => [...prev, { topic, isCompleted, _id }]);
            }
        } catch (error) {
            console.error("Error creating todo:", error);
        }
    }

    const updateTodo = async (todoId, topic, isCompleted) => {
        try {
            await fetchWithAutoRefresh(`${API_URL}/api/update/todo`, 'PUT', 'application/json', JSON.stringify({ todoId, topic, isCompleted }));
        } catch (error) {
            console.error("Error updating Todo:", error);
        }
    }

    const deleteTodo = async (todoId) => {
        try {
            await fetchWithAutoRefresh(`${API_URL}/api/delete/todo/${todoId}`, 'DELETE', null, null);
        } catch (error) {
            console.error("Error deleting Todo:", error);
        }
    }

    useEffect(() => {
        const getTodo = async () => {
            try {
                const response = await fetchWithAutoRefresh(`${API_URL}/api/read/todo`, 'GET', 'application/json', null);
                if (response.success) {
                    setAddTask(response.todos);
                } else {
                    setAddTask([]);
                }
            } catch (error) {
                console.error("Error fetching Todos:", error);
            }
        }
        getTodo();
    }, []);


    // --- HANDLERS ---

    const handleForm = (e) => {
        e.preventDefault();
        handleTask();
    }

    const handleTask = () => {
        if (text.trim().length !== 0) {
            createTodo(text);
            settext('');
        }
    }

    async function handleDelete(id) {
        try {
            // Optimistic UI Update
            setAddTask(prev => prev.filter((task) => task._id !== id));
            await deleteTodo(id);
        } catch (error) {
            console.error("Delete failed", error);
        }
    }

    async function handleTaskCompletion(ele) {
        const newStatus = !ele.isCompleted;
        // Optimistic Update
        setAddTask(prevTasks => prevTasks.map(task => 
            task._id === ele._id ? { ...task, isCompleted: newStatus } : task
        ));
        await updateTodo(ele._id, ele.topic, newStatus);
    }

    function startEdit(ele, idx) {
        setEditId(idx);
        setEditedText(ele.topic);
    }

    async function saveTask(ele, idx) {
        if (!editedText.trim()) return;
        
        const updatedTasks = [...addTask];
        updatedTasks[idx].topic = editedText;
        setAddTask(updatedTasks);
        setEditId(null);
        await updateTodo(ele._id, editedText, ele.isCompleted);
    }

    return (
        <div className={`flex flex-col items-center w-full min-h-[80vh] pt-10 gap-8 ${containerClass}`}>

            {/* Header */}
            <div className="text-center space-y-2">
                <h1 className="text-4xl font-black bg-gradient-to-r from-indigo-500 to-purple-500 bg-clip-text text-transparent">
                    Daily Tasks
                </h1>
                <p className={`text-sm opacity-60`}>Stay organized and get things done.</p>
            </div>

            {/* Input Section - Modern Capsule Style */}
            <form
                onSubmit={handleForm}
                className="w-full max-w-2xl px-4 relative group"
            >
                <input
                    className={`w-full pl-6 pr-32 py-4 rounded-2xl text-lg outline-none border transition-all duration-300 focus:ring-2 focus:ring-indigo-500/50 shadow-sm ${inputBg} ${placeholderColor}`}
                    value={text}
                    onChange={(e) => { settext(e.target.value) }}
                    type="text"
                    placeholder="What needs to be done?"
                />

                <button
                    type="submit"
                    className="absolute right-6 top-2.5 bottom-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl px-6 flex items-center gap-2 transition-transform active:scale-95 shadow-md hover:shadow-lg hover:shadow-indigo-500/30"
                >
                    <Plus size={20} /> Add
                </button>
            </form>

            {/* Task List */}
            <div className="w-full max-w-2xl px-4 flex flex-col gap-3 pb-10">
                {addTask.length > 0 ? (
                    addTask.map((ele, idx) => {
                        const isEditing = editId === idx;
                        
                        return (
                            <div 
                                key={idx} 
                                className={`
                                    flex items-center gap-4 p-4 rounded-2xl transition-all duration-300 group
                                    ${cardBg} shadow-sm border border-transparent hover:border-indigo-500/20
                                `}
                            >
                                {/* Checkbox */}
                                <button
                                    onClick={() => handleTaskCompletion(ele, idx)}
                                    className={`
                                        flex-shrink-0 transition-all duration-300 active:scale-90
                                        ${ele.isCompleted ? 'text-green-500' : 'text-slate-400 hover:text-indigo-500'}
                                    `}
                                >
                                    {ele.isCompleted ? (
                                        <CheckCircle2 size={26} strokeWidth={2} className="fill-green-500/10" />
                                    ) : (
                                        <Circle size={26} strokeWidth={2} />
                                    )}
                                </button>

                                {/* Task Content (Input or Text) */}
                                <div className="flex-1 min-w-0">
                                    {isEditing ? (
                                        <input
                                            className={`w-full bg-transparent border-b-2 border-indigo-500 outline-none py-1 text-lg font-medium ${isDark ? 'text-white' : 'text-slate-800'}`}
                                            value={editedText}
                                            onChange={(e) => setEditedText(e.target.value)}
                                            autoFocus
                                            onKeyDown={(e) => e.key === 'Enter' && saveTask(ele, idx)}
                                        />
                                    ) : (
                                        <span 
                                            onClick={() => !ele.isCompleted && startEdit(ele, idx)}
                                            className={`
                                                block text-lg font-medium truncate cursor-pointer select-none transition-all duration-300
                                                ${ele.isCompleted ? 'line-through opacity-50 text-slate-500' : ''}
                                            `}
                                        >
                                            {ele.topic}
                                        </span>
                                    )}
                                </div>

                                {/* Actions */}
                                <div className={`flex items-center gap-2 transition-opacity duration-200 ${isEditing ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}>
                                    {isEditing ? (
                                        <button
                                            onClick={() => saveTask(ele, idx)}
                                            className="p-2 bg-green-500/10 text-green-600 rounded-lg hover:bg-green-500 hover:text-white transition-colors"
                                        >
                                            <Check size={20} />
                                        </button>
                                    ) : (
                                        <button
                                            onClick={() => startEdit(ele, idx)}
                                            disabled={ele.isCompleted}
                                            className={`p-2 rounded-lg transition-colors ${ele.isCompleted ? 'opacity-0 cursor-default' : 'hover:bg-indigo-100 text-slate-400 hover:text-indigo-600 dark:hover:bg-slate-700'}`}
                                        >
                                            <Pencil size={18} />
                                        </button>
                                    )}

                                    <button
                                        onClick={() => handleDelete(ele._id)}
                                        className="p-2 rounded-lg hover:bg-red-100 text-slate-400 hover:text-red-600 dark:hover:bg-red-900/30 transition-colors"
                                    >
                                        <Trash2 size={18} />
                                    </button>
                                </div>
                            </div>
                        )
                    })
                ) : (
                    // Empty State
                    <div className="flex flex-col items-center justify-center py-10 opacity-50">
                        <div className="bg-indigo-500/10 p-4 rounded-full mb-3">
                           <CheckCircle2 size={40} className="text-indigo-500" />
                        </div>
                        <p className="text-lg">No tasks yet. Add one above!</p>
                    </div>
                )}
            </div>

        </div>
    )
}

export default Todo