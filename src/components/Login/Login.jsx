import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../Context/AuthContext.jsx';


/* 

task.field -> Looks for a key named "field". (Wrong)
task[field] -> Looks at the variable field, sees it contains the string "title", and looks for the key named "title". (Correct)


*/

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');
  
  // 🟢 Improvement 1: Add Loading State
  const [isLoading, setIsLoading] = useState(false);

  const navigate = useNavigate();
  const { login } = useAuth();

  // 🟢 Improvement 2: Centralized API URL (Best Practice)
  const API_URL = import.meta.env.VITE_API_URL;

  const handleSubmit = async (e) => {
    
    e.preventDefault();

    if (password.length < 6) {
      setPasswordError("Password must be at least 6 characters long.");
      return; 
    }
      
    setIsLoading(true); // Start loading

    try {
      const response = await fetch(`${API_URL}/api/Login`, {
          method: 'POST',
          headers: {
             'Content-Type': 'application/json',
          },
          credentials: 'include', 
          body: JSON.stringify({ email, password }),
      });

      // console.log(`respomnse:${response}`);
      // console.log("\n response:",response);
      
      

      const data = await response.json();


      if (data.success) {
        // Update Context
        login(data.user);
        
        // 🟢 Improvement 3: Robust Role Checking (Case-insensitive safety)
        const role = data?.user?.isUser?.toLowerCase();

        // 

        if(role === "admin"){
               navigate("/AdminDashBoard") 

        } else if( role === "superadmin"){
               navigate("/admin/SuperAdminDashboard")
        }
        else if(role === "student"){
              navigate("/");
         }// else {
        //      // Fallback for unknown roles
        //      navigate("/"); 
        // }

      } else {
        alert(data.message || "Login failed");
      }

    } catch (error) {
      console.error("Login Error:", error);
      alert("Could not connect to server. Is the Backend running?");
    } finally {
      setIsLoading(false); // Stop loading regardless of success/fail
    }
  };

  const handlePasswordChange = (e) => {
    const newPassword = e.target.value;
    setPassword(newPassword);
    if (newPassword.length > 0 && newPassword.length < 6) {
      setPasswordError("Password is too short");
    } else {
      setPasswordError(""); 
    }
  };

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-slate-900 p-4">
      <div className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl">
        
        <div className="bg-indigo-600 p-8 text-center">
          <h1 className="text-3xl font-bold text-white tracking-wide">Welcome Back</h1>
          <p className="text-indigo-200 mt-2">Sign in to your account</p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-6 p-8">
          {/* Email Input */}
          <div className="flex flex-col gap-2">
            <label className="text-sm font-semibold text-gray-600">Email Address</label>
            <input
              className="w-full rounded-lg border border-gray-300 bg-gray-50 px-4 py-3 text-gray-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 transition-all"
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              type="email"
              required
            />
          </div>

          {/* Password Input */}
          <div className="flex flex-col gap-2">
            <label className="text-sm font-semibold text-gray-600">Password</label>
            <input
              className={`w-full rounded-lg border px-4 py-3 text-gray-900 outline-none transition-all ${
                passwordError ? 'border-red-500 focus:ring-red-200' : 'border-gray-300 focus:ring-indigo-200 focus:border-indigo-500'
              }`}
              placeholder="••••••••"
              value={password}
              onChange={handlePasswordChange} 
              type="password"
            />
            {passwordError && (
              <p className="text-xs text-red-500 font-semibold animate-bounce">{passwordError}</p>
            )}
          </div>

          {/* Submit Button with Loading State */}
          <button
            type="submit"
            className="mt-2 w-full flex justify-center items-center rounded-lg bg-indigo-600 py-3 font-bold text-white shadow-lg transition-transform hover:bg-indigo-700 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={password.length < 6 || isLoading} 
          >
            {isLoading ? (
               <svg className="animate-spin h-5 w-5 text-white" viewBox="0 0 24 24">
                 <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                 <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
               </svg>
            ) : "Sign In"}
          </button>

          <div className='flex justify-between items-center text-sm mt-2'>
            <p className="text-gray-600">
              New here? <Link className='text-indigo-600 font-semibold hover:underline' to='/register'>Create Account</Link>
            </p>
            <Link className='text-indigo-500 hover:text-indigo-700 transition-colors' to='/changePassword'>
              Forgot Password?
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Login;