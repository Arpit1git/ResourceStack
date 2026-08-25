
import { Camera, Check, User, X } from 'lucide-react';
import { useState, useRef, useEffect} from 'react';
import {fetchWithAutoRefresh} from '../../../Utils/FetchWithAuth.jsx';
import { useNavigate } from 'react-router-dom';
import {useAuth} from '../../../Context/AuthContext.jsx';



const UserLayout = () => {


      const {user,updateUser,activeView,toggleViewMode} = useAuth();
      console.log("user :",user);
      
      const fileInputRef = useRef(null);
      const navigate = useNavigate();
      const API_URL = import.meta.env.VITE_API_URL;


    const [formData, setFormData] = useState({

                username: user?.username || "",
                regdNo: user?.regdNo || "",
                course: user?.course || "",
                semester: user?.semester || "",
                phoneNo: user?.phoneNo || "",
                gender: user?.gender || "",
    });


    const [toggleReadOnly, setToggleReadOnly] = useState({

          username:true,
          regdNo:true,
          course:true,
          semester:true,
          phoneNo:true,
          gender:true,

   })


    const [profileImage, setProfileImage] = useState(user?.profilePic||"https://img.freepik.com/free-vector/user-circles-set_78370-4704.jpg");





    useEffect(() => {

      if(user){

            setFormData({
                username: user.username || "",
                regdNo: user.regdNo || "",
                course: user.course || "",
                semester: user.semester || "",
                phoneNo: user.phoneNo || "",
                gender: user.gender || "",
            });

       
       if(user.profilePic)
         {
        setProfileImage(user?.profilePic);
          }

      }

    //   console.log("user from userLayout.jsx",user);
      

    }, [user])

   
    const handleAccountMode =()=>{
     console.log("handleAccountMode before:",activeView);
     toggleViewMode();
     console.log("handleAccountMode after:",activeView);
     

     if(activeView==='Admin'){
        navigate('/');
     }else if(activeView==='Student'){
        navigate('/AdminDashBoard');
     }
     else if(activeView === 'SuperAdmin'){
         navigate('/admin/SuperAdminDashboard')
     }
        
    }



    const handleToggle = (id) => {
         setToggleReadOnly(prev=>({...prev,[id]:!prev[id]}));
    }



      const updateUserDetailOnServer = async ( field, value)=>{


         try {

                       

          const body =JSON.stringify({[field]:value});
        //   console.log("field from updateUserDetailOnServer :",body);
          const response  = await fetchWithAutoRefresh(`${API_URL}/api/updateProfile`,'PUT','application/json', body);

        //    console.log("response from useLayout.jsx :",UserLayout);

        //    console.log("response from userLayout.jsx nedd currere :",response);

    
        if(response.success)

           {

                
                 await  updateUser(response.user);
                 alert("Profile Updated Successfully");
                 return true;
           }else{

              console.error("\n Error updating profile:response",response);
              alert("Failed to update profile: " + response?.message);
              return false;

           }

         } catch (error) {

            console.error("Error updating profile:", error);
            alert("An error occurred while updating profile. Please try again later.");
            return false;

         }


    }

    const handleSave = async (id) => {
      const success = await  updateUserDetailOnServer(id,formData[id]);
      if(success) setToggleReadOnly(prev=>({...prev,[id]:true}));
    }

     const handleImageClick = () => fileInputRef.current.click();

      const updateProfilePic = async (e) => {

    const file = e.target.files[0];
    if (!file) return;



    // 1. Optimistic UI (Show image immediately)

    setProfileImage(URL.createObjectURL(file));

    // 2. Prepare FormData

    const formData = new FormData();

    formData.append('profileImage', file); // Field name must match backend 'upload.single(...)'

    try {

      const response = await fetchWithAutoRefresh(`${API_URL}/api/profile/upload-pic`,'PUT',null,formData)

       const data = await response ;

        if (data.success) {
            console.log("Upload Success:", data);
            console.log("url of uploaded image :",data.user);
          
            updateUser(data.user || data.data);    
    

            // 6. Set real URL  
            setProfileImage(data?.user?.profilePic);
            alert("file uploaded Successfully");
        } else {
            console.error("Upload Failed:", data.message);
            alert("Upload Failed: " + data.message);
        }
    } catch (error) {
        console.error("Network Error:", error);
    }
        };
    
        
     const handlePassword=()=>{
      navigate('/changePassword')
    }


    // --- NEW UI STARTS HERE ---

    return (

        <div className="min-h-screen w-full bg-gray-50 flex flex-col">

            {/* 1. TOP BANNER (Black/Dark Gray) */}

            <div className="h-64 w-full bg-gray-900 relative">

                <div className="absolute top-8 left-0 w-full flex flex-col items-center justify-center z-10 text-white">

                    {/* Image Circle */}

                    <div className="relative group cursor-pointer" onClick={handleImageClick}>

                        <div className="w-32 h-32 rounded-lg border-4 border-gray-700 overflow-hidden bg-white shadow-xl">

                            <img className="w-full h-full object-cover" src={profileImage} alt="Profile" />


                            <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300">

                                <Camera size={32} className="text-white" />

                            </div>

                        
                        </div>

                    </div>

                    {/* Name Below Image */}

                    <h1 className="mt-4 text-2xl font-bold tracking-wide">{formData.username || "User"}</h1>

                    <input type="file" name='profileImage' ref={fileInputRef} onChange={updateProfilePic} className="hidden" />

                </div>

            </div>

            {/* 2. MAIN CARD CONTENT */}

            <div className="flex-1 w-full max-w-4xl mx-auto px-4 -mt-10 mb-20 relative z-20">


         <div className="bg-white rounded-lg shadow-lg overflow-hidden border border-gray-100">

                   

                    {/* --- SECTION: BASIC INFO --- */}

                    <div className="p-6 sm:p-8">

                        <h2 className="text-lg font-semibold text-gray-800 mb-6 border-b pb-2">Basic Info</h2>

                       

                        {/* ROW 1: NAME */}

                        <div className="flex flex-col sm:flex-row sm:items-center justify-between py-4 border-b border-gray-100 hover:bg-gray-50 px-2 transition-colors">

                            <div className="sm:w-1/3 text-gray-500 font-medium text-sm mb-1 sm:mb-0">Name</div>

                            <div className="sm:w-2/3 flex items-center justify-between gap-4">

                                {toggleReadOnly.username ? (

                                    <>

                                        <div className="text-gray-900 font-medium text-sm truncate pr-4">{formData.username}</div>

                                        <button onClick={() => handleToggle('username')} className="text-blue-500 font-semibold text-sm hover:underline">Edit</button>

                                    </>

                                ) : (

                                    <div className="flex-1 flex gap-2">

                                        <input className="w-full p-1.5 border rounded text-sm focus:ring-2 focus:ring-blue-100 outline-none" value={formData.username} onChange={(e) => setFormData({...formData,username:e.target.value})} />

                                        <button onClick={() => handleSave('username')} className="p-1.5 bg-blue-600 text-white rounded"><Check size={16}/></button>

                                        <button onClick={() => { setFormData({...formData,username:user.username}); handleToggle('username'); }} className="p-1.5 bg-gray-200 text-gray-600 rounded"><X size={16}/></button>

                                    </div>

                                )}

                            </div>

                        </div>



                        {/* ROW 2: GENDER */}

                        <div className="flex flex-col sm:flex-row sm:items-center justify-between py-4 border-b border-gray-100 hover:bg-gray-50 px-2 transition-colors">

                            <div className="sm:w-1/3 text-gray-500 font-medium text-sm mb-1 sm:mb-0">Gender</div>

                            <div className="sm:w-2/3 flex items-center justify-between gap-4">

                                {toggleReadOnly.gender ? (

                                    <>

                                        <div className="text-gray-900 font-medium text-sm truncate pr-4">{formData.gender}</div>

                                        <button onClick={() => handleToggle('gender')} className="text-blue-500 font-semibold text-sm hover:underline">Edit</button>

                                    </>

                                ) : (

                                    <div className="flex-1 flex gap-2">

                                        <input className="w-full p-1.5 border rounded text-sm focus:ring-2 focus:ring-blue-100 outline-none" value={formData.gender} onChange={(e) =>setFormData({...formData,gender:e.target.value})} />

                                        <button onClick={() => handleSave('gender')} className="p-1.5 bg-blue-600 text-white rounded"><Check size={16}/></button>

                                        <button onClick={() => { setFormData({...formData,gender:user.gender}); handleToggle('gender'); }} className="p-1.5 bg-gray-200 text-gray-600 rounded"><X size={16}/></button>

                                    </div>

                                )}

                            </div>

                        </div>



                        {/* ROW 3: PHONE */}

                        <div className="flex flex-col sm:flex-row sm:items-center justify-between py-4 border-b border-gray-100 hover:bg-gray-50 px-2 transition-colors">

                            <div className="sm:w-1/3 text-gray-500 font-medium text-sm mb-1 sm:mb-0">Phone Number</div>

                            <div className="sm:w-2/3 flex items-center justify-between gap-4">

                                {toggleReadOnly.phoneNo ? (

                                    <>

                                        <div className="text-gray-900 font-medium text-sm truncate pr-4">{formData.phoneNo}</div>

                                        <button onClick={() => handleToggle('phoneNo')} className="text-blue-500 font-semibold text-sm hover:underline">Edit</button>

                                    </>

                                ) : (

                                    <div className="flex-1 flex gap-2">

                                        <input className="w-full p-1.5 border rounded text-sm focus:ring-2 focus:ring-blue-100 outline-none" value={formData.phoneNo} onChange={(e) => setFormData({...formData,phoneNo:e.target.value})} />

                                        <button onClick={() => handleSave('phoneNo')} className="p-1.5 bg-blue-600 text-white rounded"><Check size={16}/></button>

                                        <button onClick={() => { setFormData({...formData,phoneNo:user.phoneNo}); handleToggle('phoneNo'); }} className="p-1.5 bg-gray-200 text-gray-600 rounded"><X size={16}/></button>

                                    </div>

                                )}

                            </div>

                        </div>

                    </div>



                    {/* --- SECTION: ACADEMIC DETAILS --- */}

                    <div className="p-6 sm:p-8 bg-gray-50/30 border-t">

                        <h2 className="text-lg font-semibold text-gray-800 mb-6 border-b pb-2">Academic Details</h2>



                        {/* ROW 4: REGD NO */}

                        <div className="flex flex-col sm:flex-row sm:items-center justify-between py-4 border-b border-gray-100 hover:bg-gray-50 px-2 transition-colors">

                            <div className="sm:w-1/3 text-gray-500 font-medium text-sm mb-1 sm:mb-0">Registration No</div>

                            <div className="sm:w-2/3 flex items-center justify-between gap-4">

                                {toggleReadOnly.regdNo ? (

                                    <>

                                        <div className="text-gray-900 font-medium text-sm truncate pr-4">{formData.regdNo}</div>

                                        <button onClick={() => handleToggle('regdNo')} className="text-blue-500 font-semibold text-sm hover:underline">Edit</button>

                                    </>

                                ) : (

                                    <div className="flex-1 flex gap-2">

                                        <input className="w-full p-1.5 border rounded text-sm focus:ring-2 focus:ring-blue-100 outline-none" value={formData.regdNo} onChange={(e) => setFormData({...formData,regdNo:e.target.value})} />

                                        <button onClick={() => handleSave('regdNo')} className="p-1.5 bg-blue-600 text-white rounded"><Check size={16}/></button>

                                        <button onClick={() => { setFormData({...formData,regdNo:user.regdNo}); handleToggle('regdNo'); }} className="p-1.5 bg-gray-200 text-gray-600 rounded"><X size={16}/></button>

                                    </div>

                                )}

                            </div>

                        </div>



                        {/* ROW 5: COURSE */}

                        <div className="flex flex-col sm:flex-row sm:items-center justify-between py-4 border-b border-gray-100 hover:bg-gray-50 px-2 transition-colors">

                            <div className="sm:w-1/3 text-gray-500 font-medium text-sm mb-1 sm:mb-0">Course</div>

                            <div className="sm:w-2/3 flex items-center justify-between gap-4">

                                {toggleReadOnly.course ? (

                                    <>

                                        <div className="text-gray-900 font-medium text-sm truncate pr-4">{formData.course}</div>

                                        <button onClick={() => handleToggle('course')} className="text-blue-500 font-semibold text-sm hover:underline">Edit</button>

                                    </>

                                ) : (

                                    <div className="flex-1 flex gap-2">

                                        <input className="w-full p-1.5 border rounded text-sm focus:ring-2 focus:ring-blue-100 outline-none" value={formData.course} onChange={(e) => setFormData({...formData,course:e.target.value})} />

                                        <button onClick={() => handleSave('course')} className="p-1.5 bg-blue-600 text-white rounded"><Check size={16}/></button>

                                        <button onClick={() => { setFormData({...formData,course:user.course}); handleToggle('course'); }} className="p-1.5 bg-gray-200 text-gray-600 rounded"><X size={16}/></button>

                                    </div>

                                )}

                            </div>

                        </div>



                        {/* ROW 6: SEMESTER */}

                        <div className="flex flex-col sm:flex-row sm:items-center justify-between py-4 border-b border-gray-100 hover:bg-gray-50 px-2 transition-colors">

                            <div className="sm:w-1/3 text-gray-500 font-medium text-sm mb-1 sm:mb-0">Semester</div>

                            <div className="sm:w-2/3 flex items-center justify-between gap-4">

                                {toggleReadOnly.semester ? (

                                    <>

                                        <div className="text-gray-900 font-medium text-sm truncate pr-4">{formData.semester}</div>

                                        <button onClick={() => handleToggle('semester')} className="text-blue-500 font-semibold text-sm hover:underline">Edit</button>

                                    </>

                                ) : (

                                    <div className="flex-1 flex gap-2">

                                        <input className="w-full p-1.5 border rounded text-sm focus:ring-2 focus:ring-blue-100 outline-none" value={formData.semester} onChange={(e) => setFormData({...formData,semester:e.target.value})} />

                                        <button onClick={() => handleSave('semester')} className="p-1.5 bg-blue-600 text-white rounded"><Check size={16}/></button>

                                        <button onClick={() => { setFormData({...formData,semester:user.semester}); handleToggle('semester'); }} className="p-1.5 bg-gray-200 text-gray-600 rounded"><X size={16}/></button>

                                    </div>

                                )}

                            </div>

                        </div>



                    </div>



                   

                   

                   <div className="p-6 sm:p-8 bg-gray-50/30 border-t">

                         <h2 className="text-lg font-semibold text-gray-800 mb-6 border-b pb-2">Account</h2>

                     <div className="flex flex-col sm:flex-row sm:items-center justify-between py-4 border-b border-gray-100 hover:bg-gray-50 px-2 transition-colors">

                      <div className="sm:w-1/3 text-gray-500 font-medium text-sm mb-1 sm:mb-0">Password</div>



                         <div className="sm:w-2/3 flex items-center justify-between gap-4">

                         <button

                         onClick={handlePassword}

                         className="text-blue-500 font-semibold text-sm hover:underline"

                         >

                          Change Password

                       

                         </button>

                         </div>



                    </div>

                   </div>

                    <div>
                        {

                       ( user?.isUser==='Admin' || user?.isUser==='SuperAdmin' )&&(
                            <div  className="p-6 sm:p-8 bg-gray-50/30 border-t">
                          <h2 className="text-lg font-semibold text-gray-800 mb-6 border-b pb-2">Switch Account</h2>
                           <div className="flex flex-col sm:flex-row sm:items-center justify-between py-4 border-b border-gray-100 hover:bg-gray-50 px-2 transition-colors">

                      <div className="sm:w-1/3 text-gray-500 font-medium text-sm mb-1 sm:mb-0">switch</div>

                         <div className="sm:w-2/3 flex items-center justify-between gap-4">
                         <button
                         onClick={handleAccountMode}
                         className="text-blue-500 font-semibold text-sm hover:underline"
                         >
                          Change Account Mode
                         </button>
                         </div>
                    </div>
                    </div>
                       )
                    }
                    </div>
                </div>
            </div>
        </div>

    )

}



export default UserLayout;