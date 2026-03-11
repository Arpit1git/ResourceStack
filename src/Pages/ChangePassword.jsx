import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom"; 

const ChangePassword = () => {


    const navigate = useNavigate(); 
    const [isOtpSent, setIsOtpSent] = useState(false);
    const [otp, setOtp] = useState('');

    // We only need email first. Password fields come later.
    const [email, setEmail] = useState(""); 
    
    const [passwords, setPasswords] = useState({
        password: "",
        confirmPassword: ""
    });

    const API_URL = import.meta.env.VITE_API_URL;

    // --- LOGIC 1: SEND OTP (Step 1) ---
    const handleSendOtp = async (e) => {
        e.preventDefault();

        try {
            // 1. Send the Typed Email to Backend
            const response = await fetch(`${ API_URL}/api/auth/forget_password`, { 
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: email }) 
            });

            const data = await response.json();

            if (response.ok) {
                alert("OTP sent successfully!");
                
                // ✅ YOUR LOGIC: Set email in localStorage ONLY after success
                localStorage.setItem("reset_email", email);
                
                // Show the next step (OTP + Password fields)
                setIsOtpSent(true); 
            } else {
                alert(data.message || "User not found with this email.");
            }
        } catch (error) {
            console.error("Error:", error);
            alert("Network Error");
        }
    };

    // --- LOGIC 2: FINAL RESET (Step 2) ---
    const handleResetPassword = async (e) => {
        e.preventDefault();

        // 1. Get the email we saved earlier
        const savedEmail = localStorage.getItem("reset_email");

        if (!savedEmail) {
            alert("Session expired. Please enter email again.");
            setIsOtpSent(false); // Go back to start
            return;
        }

        if (passwords.password !== passwords.confirmPassword) {
            alert("Passwords do not match");
            return;
        }

        try {
            const response = await fetch(`${API_URL}/api/auth/reset_password`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    email: savedEmail, // Use the one from LocalStorage
                    password: passwords.password,
                    confirmPassword: passwords.confirmPassword,
                    otp: otp 
                })
            });

            const data = await response.json();

            if (response.ok) {
                alert("Password Changed Successfully!");
                
                localStorage.removeItem("reset_email");
                navigate('/login');
            } else {
                alert(data.message || "Invalid OTP or Error");
            }

        } catch (error) {
            console.error("Error:", error);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
            <div className="bg-white w-full max-w-md rounded-lg shadow-md border border-gray-200 p-8">
                
                <h2 className="text-2xl font-bold text-gray-800 mb-6 border-b border-gray-200 pb-4">
                    {isOtpSent ? "Set New Password" : "Forgot Password"}
                </h2>

                
                <form onSubmit={isOtpSent ? handleResetPassword : handleSendOtp} className="space-y-5">
                    
                  
                    {!isOtpSent && (
                        <div>
                            <label className="block text-gray-700 font-bold mb-2 text-sm">Enter Registered Email</label>
                            <input 
                                type="email" 
                                placeholder="student@example.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full px-3 py-2 border rounded focus:ring-2 focus:ring-blue-500"
                                required
                            />
                        </div>
                    )}

                   
                    {isOtpSent && (
                        <>
                            <div className="bg-blue-50 p-3 rounded text-sm text-blue-800 mb-4">
                                OTP sent to: <strong>{localStorage.getItem("reset_email")}</strong>
                            </div>

                            <div>
                                <label className="block text-gray-700 font-bold mb-2 text-sm">New Password</label>
                                <input 
                                    type="password" 
                                    placeholder="New Password"
                                    value={passwords.password}
                                    onChange={(e) => setPasswords({...passwords, password: e.target.value})}
                                    className="w-full px-3 py-2 border rounded focus:ring-2 focus:ring-blue-500"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-gray-700 font-bold mb-2 text-sm">Confirm Password</label>
                                <input 
                                    type="password" 
                                    placeholder="Confirm Password"
                                    value={passwords.confirmPassword}
                                    onChange={(e) => setPasswords({...passwords, confirmPassword: e.target.value})}
                                    className="w-full px-3 py-2 border rounded focus:ring-2 focus:ring-blue-500"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-gray-700 font-bold mb-2 text-sm">OTP Code</label>
                                <input 
                                    type="text" 
                                    placeholder="Enter 4-digit OTP"
                                    value={otp}
                                    onChange={(e) => setOtp(e.target.value)}
                                    className="w-full px-3 py-2 border border-blue-300 rounded text-center font-bold tracking-widest"
                                    required
                                />
                            </div>
                        </>
                    )}

                    <button 
                        type="submit"
                        className={`w-full font-medium py-2 px-6 rounded shadow-sm text-white ${isOtpSent ? "bg-green-600 hover:bg-green-700" : "bg-blue-600 hover:bg-blue-700"}`}
                    >
                        {isOtpSent ? "Reset Password" : "Send OTP"}
                    </button>

                </form>
            </div>
        </div>
    );
};

export default ChangePassword;