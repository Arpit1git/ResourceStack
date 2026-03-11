import React, { useState } from 'react';
import { fetchWithAutoRefresh } from '../../Utils/FetchWithAuth';
import { useNavigate } from 'react-router-dom'; 

const SearchBar = () => {
  const [adminName, setAdminName] = useState("");
  const [loading, setLoading] = useState(false); 
  const [searchedAdmin, setSearchedAdmin] = useState([]); 
  const [errorMsg, setErrorMsg] = useState(""); 

  const API_URL = import.meta.env.VITE_API_URL;
  const navigate = useNavigate();


  const handleAssignTask = (adminItem) => {
     // We do NOT render the component here.
     // We navigate to the route and pass data in 'state'
     console.log("Navigating to Task Page with:", adminItem);
     navigate('/admin/assign-task', { state: { adminData: adminItem } });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(""); 
    setSearchedAdmin([]); 

    try {
      const response = await fetchWithAutoRefresh(
        `${API_URL}/api/superAdmin/searchAdmin`,
        "POST",
        "application/json",
        JSON.stringify({ adminName })
      );

      if (!response.success) {
        setErrorMsg(response.message || "Admin not found");
        return;
      }

      const adminsList = response.data.map((item) => ({
        id: item._id,
        name: item.username,     
        avtar: item.profilePic,   
        email: item.email,
        gender: item.gender,
      }));

      if (adminsList.length === 0) {
        setErrorMsg("No Admins found.");
      } else {
        setSearchedAdmin(adminsList);
      }

    } catch (error) {
      console.error("Error while Searching:", error.message);
      setErrorMsg("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4">
      <form onSubmit={handleSubmit} className="flex gap-2 mb-4">
        <input 
          className="border p-2 rounded"
          placeholder="Enter Admin Name"
          type="text" 
          value={adminName} 
          required
          onChange={(e) => setAdminName(e.target.value)}
        />
        <button type="submit" className="bg-blue-500 text-white p-2 rounded">
          Search
        </button>
      </form>
 
      {loading && <p>Searching...</p>}
      {errorMsg && <div className="text-red-500">{errorMsg}</div>}
      
      {!loading && searchedAdmin.length > 0 && (
        <ul className="flex flex-col gap-2">
          {searchedAdmin.map((item) => (
            <li 
              key={item.id}
              onClick={() => handleAssignTask(item)}
              className="flex items-center gap-4 p-3 border rounded cursor-pointer hover:bg-gray-100"
            >
              <div className="w-10 h-10 rounded-full overflow-hidden bg-gray-200">
                 <img src={item.avtar || "https://via.placeholder.com/150"} alt="profile" className="w-full h-full object-cover" />
              </div>
              <div className="flex flex-col text-sm">
                <span className="font-bold">{item.name}</span>
                <span className="text-gray-600">{item.email}</span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default SearchBar;