
import { createContext, useContext, useEffect, useState } from "react";
import { fetchWithAutoRefresh }  from '../Utils/FetchWithAuth.jsx';



const AuthContext = createContext();

export const AuthProvider = ({ children }) => {

    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true); 
    const [activeView, setActiveView] = useState(null); // 'Admin' or 'Student'

    const API_URL = import.meta.env.VITE_API_URL;

    // console.log("ActiveView before",activeView);

    const toggleViewMode = () => {
        if (user?.isUser === 'Admin') {
            setActiveView(prev => prev === 'Admin' ? 'Student' : 'Admin');
            
            console.log("ActiveView after",activeView);
        }

        else if (user?.isUser === 'SuperAdmin') {
            setActiveView(prev => prev === 'SuperAdmin' ? 'Student' : 'SuperAdmin');
        }
    };

     


    useEffect(() => {
       const checkUserLoggedIn = async () => {
        try {
           const data = await fetchWithAutoRefresh(`${API_URL}/api/me`);

            //    const data = await response.json();

         
           

           if(data.success){
               setUser(data.user);
               // CRITICAL FIX: Set activeView based on the fetched user role
               setActiveView(data.user.isUser); 
              console.log("3rd data:from AuthContext:",user);

           } else {
               setUser(null);
               setActiveView(null);
              
           }
        } catch (error) {
            console.log("Not logged in");
            setUser(null);
            return null;
        } finally{
            setLoading(false);

        }
       };
       
       checkUserLoggedIn();
    }, []);





    // --- 3. LOGIN HELPER ---
    const login = (userData) => {
        setUser(userData);
        // FIX: Also set activeView on login
        setActiveView(userData.isUser);
        console.log("ActiveView",activeView);
        
    };




    // --- 4. UPDATE USER HELPER ---
    const updateUser = (updateCredential) => {
        if (!updateCredential) return;
        setUser(prevUser=>({
            ...prevUser,
            ...updateCredential
        }));
        // We usually don't reset activeView on update, unless their role changed
        if(updateCredential.isUser && updateCredential.isUser !== user?.isUser){
             setActiveView(updateCredential.isUser);
        }
    };

    // --- 5. LOGOUT HELPER ---
    const logOut = async () => {
      try {
        await fetch(`${API_URL}/api/logout`,{
            method:'POST',
            credentials:'include',
            headers:{ 'Content-Type': 'application/json' }
        });
      } catch (error) {
         console.error("Logout failed:", error);
      } finally   {
         setUser(null);
         setActiveView(null);
      }
    };

    return (
        <AuthContext.Provider value={{ user, login, updateUser, logOut, loading, toggleViewMode, activeView }}>
            {!loading ? children : (
                <div className="h-screen flex items-center justify-center bg-slate-900 text-white">
                    Loading... 
                </div>
            )}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);