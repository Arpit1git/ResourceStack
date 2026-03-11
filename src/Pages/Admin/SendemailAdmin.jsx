import { useState } from "react";
import { fetchWithAutoRefresh } from '../../Utils/FetchWithAuth.jsx'; 
import {RegisterAdmin} from './RegisterAdmin.jsx';

export const SendemailAdmin = () => {

  const [email, setEmail] = useState("");
  const [dataSending, setDataSending] = useState(false);

  const API_URL = import.meta.env.VITE_API_URL  ;

  const handleFormSubmit = async (e) => { 
    e.preventDefault();

    if(!email) return alert("Please enter an email");

    setDataSending(true); 

    try {
    
        const payload = {email:email};

       
        const response = await fetchWithAutoRefresh(
          `${API_URL}/api/admin/invite`,'POST','application/json',JSON.stringify(payload) 
        );

       
        const data = response; 


        if (data?.success) {
            alert('Email sent successfully!');
            setEmail(""); 
        } else {
            alert(data?.message || "Something went wrong");
        }

    } catch (mailError) {
        console.error("Error sending email:", mailError);
        
        alert(mailError.message || "Unknown Connection Error"); 
    } finally {
        setDataSending(false); 
    }
  }

 
  const inputClass = "w-full rounded-lg border border-gray-300 bg-gray-50 p-3 text-gray-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all";

  const buttonClass = "w-full rounded-lg bg-indigo-600 px-5 py-3 text-sm font-bold text-white shadow-md transition-all hover:bg-indigo-700 hover:shadow-lg active:scale-95 disabled:opacity-70 disabled:cursor-not-allowed";

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-slate-900 p-4">
        
        <div className="w-full max-w-md rounded-xl bg-white p-8 shadow-2xl">
            
            <div className="mb-6 text-center">
                <h1 className="text-2xl font-bold text-gray-800">Invite New Admin</h1>
                <p className="mt-2 text-sm text-gray-500">Send an invitation link to a new administrator.</p>
            </div>

            <form onSubmit={handleFormSubmit} className="flex flex-col gap-5">
                
                <div>
                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                        Email Address
                    </label>
                    <input 
                        type="email" 
                        className={inputClass}
                        placeholder="admin@college.edu"
                        value={email}
                        
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />
                </div>

                <button
                    type="submit"
                    className={buttonClass}
                    disabled={dataSending} 
                >
                   
                    {dataSending ? (
                        <span className="flex items-center justify-center gap-2">
                           <svg className="h-5 w-5 animate-spin text-white" fill="none" viewBox="0 0 24 24">
                             <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                             <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                           </svg>
                           SENDING...
                        </span>
                    ) : (
                        "SEND INVITE"
                    )}
                </button>

            </form>
        </div>
    </div>
  )
}

