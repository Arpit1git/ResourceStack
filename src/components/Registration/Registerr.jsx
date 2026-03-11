import  { useEffect, useState } from 'react'
import {  useNavigate, useSearchParams } from "react-router-dom";



const Registerr = ({endpoint}) => {
   
     const navigate = useNavigate();
     const [searchParams] = useSearchParams();
   
    const token = searchParams.get('token');

     useEffect(() => {
     console.log(`token : ${token} `);
     }, []);
     
      
    
     

    const [formData, setFormData] = useState({
        username:"",
        email :"",
        password :"",
        confirmPassword :"",
        course :"BTECH",
        semester :" 1",
        gender :"",
        branch :"CSE"
    })

    // 2. CREATE THE SINGLE ERROR STATE
    const [errors, setErrors] = useState({});
    
    const validation = ()=>{
       let  newError ={};
       let  isValid =true;

        if(!formData.username)
        {
            newError.username="username is required";
            isValid=false;                            
        }

        if(!formData.email)
        {
          newError.email= "Email is Required";
          isValid=false;
        }

        if(formData.regdNo.length!==10 )
        {
           newError.regdNo = "Regd No must be exactly 10 digits";
           isValid =false;
        }


        if(!formData.gender )
        {
           newError.gender = "Gender is required";
           isValid =false;
        }

        
        if(formData.password.length < 6)
        {
          newError.password="Password is Rewquired";
          isValid=false;
        }

        if(formData.password !== formData.confirmPassword)
        {
         newError.confirmPassword ="confirmPassword is not Matched";
          isValid=false;
        }

         if(formData.phoneNo.length!==10)
        {
           newError.phoneNo = "phoneNo must be exactly 10 digits";
           isValid =false;
        }

         if(!formData.course)
        {
           newError.course = "Enter Cource";
           isValid =false;
        }


         if(!formData.semester)
        {
           newError.semester = "Semster is is Required";
           isValid =false;
        }

        if(!formData.branch)
        {
            newError.branch = "Branch is Required";
            isValid =false;
            
        }
        
       setErrors(newError) 
       return isValid;

    }

    // 3. Validation Logic
   
const handleSubmit = async (e) => {
    e.preventDefault(); 

    // 1. Run validation and save the result
    const valid = validation();

    // 2. PRINT THE ERRORS to the Console (F12 > Console)
    if (!valid) {
        console.log("Validation Failed! Here are the errors:", errors); 
        return ;
    }

    const payload={...formData};
    
    if(token){
       payload.token=token;
    }

    console.log(`payload `,payload);
    

    try {
        const response = await fetch(endpoint,{
            method:'post',
            headers:{
                   'Content-Type':'application/json',
                   },
            body:JSON.stringify(payload)

              });

        const data = await response.json()       

        console.log(`data`,data?.info);
   
        
        
   
      if(response.ok && data.success){
          alert(data?.message||"successfully_registered");
          navigate('/login');
      }

      else{
         alert(response.message || "Unknown Error Occurred");    
         setFormData(prev => ({
                    ...prev, 
                    password: '', 
                    confirmPassword: ''
                }));
        }

    } catch (error) { 
        console.log("Network Error:", error);
       alert("Could not connect to server. Is Node running?");
        
    }

    
}
   
    const inputClass = "w-full outline-none border border-gray-300 bg-gray-50 text-gray-900 focus:border-indigo-900 focus:ring-2 p-2 rounded";
    const errorClass = "text-red-500 text-xs mt-1";

    return (
        <div className='flex min-h-screen w-full items-center justify-center bg-slate-900 p-10'>
            <form 
            onSubmit={handleSubmit} 
            className="bg-white p-8 rounded-lg shadow-lg w-full max-w-lg flex flex-col gap-4">
                
                <h1 className="text-2xl font-bold text-center mb-4"> Register</h1>


                <div>
                    <label className="text-sm font-semibold text-gray-600">Enter username</label>
                    <input 
                        className={inputClass}
                        placeholder='ALOK VERMA'
                        value={formData.username}
                        onChange={(e) => setFormData(prev=>({...prev,username:e.target.value}))}
                        type="text" 
                        required
                        
                    />
                    {errors.username && <p className={errorClass}> {errors.username} </p>}
                   
                </div>

                <div>
                    <label className="text-sm font-semibold text-gray-600">Enter Email</label>
                    <input 
                        className={inputClass}
                        placeholder='username@example.com'
                        value={formData.email}
                        onChange={(e) => setFormData(prev=>({...prev,email:e.target.value}))}
                        type="email" 
                        required
                    />
                    {errors.email && <p className={errorClass}>{errors.email}</p>}
                </div>

           
                <div>
                    <label className="text-sm font-semibold text-gray-600">Enter RegdNo</label>
                    <input 
                        className={inputClass}
                        placeholder='2498963252'
                        value={formData.regdNo}
                        onChange={(e) => setFormData(prev=>({...prev,regdNo:e.target.value}))}
                        type="number"
                        required
                    />
                    {errors.regdNo && <p className={errorClass}>{errors.regdNo}</p>}
                </div>

                   <div>
                    <label className="text-sm font-semibold text-gray-600">Enter Gender</label>
                    <select className={inputClass}  value={formData.gender} onChange={(e)=>setFormData(prev=>({...prev,gender:e.target.value}))}>
                       <option value="" disabled>Select Gender </option> 
                        <option value="M">Male</option>
                        <option value="F">Female</option>
                        <option value="O">Other</option>
                    </select>
                   {errors.gender && <p className={errorClass}>{errors.gender}</p>}
                </div>

        
                <div>
                    <label className="text-sm font-semibold text-gray-600">Enter Password</label>
                    <input 
                        className={inputClass}
                        placeholder='******'
                        value={formData.password}
                        onChange={(e) => setFormData(prev=>({...prev,password:e.target.value}))}
                        type="password" 
                        required
                    />
                   {errors.password && <p className={errorClass}>{errors.password}</p>}
                </div>

        
                <div>
                    <label className="text-sm font-semibold text-gray-600">Confirm Password</label>
                    <input 
                        className={inputClass}
                        placeholder='******'
                        value={formData.confirmPassword}
                        onChange={(e) => setFormData(prev=>({...prev,confirmPassword:e.target.value}))}
                        type="password" 
                        required
                    />
                    {errors.confirmPassword && <p className={errorClass}>{errors.confirmPassword}</p>}
                </div>

             
                <div>
                    <label className="text-sm font-semibold text-gray-600">Enter Phone No</label>
                    <input 
                        className={inputClass}
                        placeholder='0123456789'
                        value={formData.phoneNo}
                        onChange={(e) => setFormData(prev=>({...prev,phoneNo:e.target.value}))}
                        type="number"
                        required 
                    />
                    {errors.phoneNo && <p className={errorClass}>{errors.phoneNo}</p>}
                </div>

           
                <div>
                    <label className="text-sm font-semibold text-gray-600">Enter Course</label>
                    <select  
                         className={inputClass}
                         value={formData.branch}
                         onChange={(e) => setFormData(prev=>({...prev,branch:e.target.value}))}
                         required
                    >
                      
                      <option value="BTECH">BTECH</option>
                      <option value="BCA">BCA</option>
                      <option value="MTECH">MTECH</option>
                      <option value="DIPLOMA">DIPLOMA</option>

                       </select>
                     {errors.branch && <p className={errorClass}>{errors.branch}</p>}
                </div>
                <div>
                    <label className="text-sm font-semibold text-gray-600">Enter Branch</label>
                    <input 
                        className={inputClass}
                        placeholder='CSE/AI-ML'
                        value={formData.course}
                        onChange={(e) =>setFormData(prev=>({...prev,course:e.target.value}))}
                        type="text" 
                        required
                    />
                     {errors.course && <p className={errorClass}>{errors.course}</p>}
                </div>

            
                <div>
                    <label className="text-sm font-semibold text-gray-600">Enter Semester</label>
                     <select 
                        className={inputClass}
                        value={formData.semester}
                        onChange={(e) => setFormData(prev=>({...prev,semester:e.target.value}))}
                        type="text" 
                        required
                    >
                       
                       <option value="1">1</option>
                       <option value="2">2</option>
                       <option value="3">3</option>
                       <option value="4">4</option>
                       <option value="5">5</option>
                       <option value="6">6</option>
                       <option value="7">7</option>
                       <option value="8">8</option>

                        </select>
                     { errors.semester && <p className={errorClass}>{ errors.semester}</p>}
                </div>

                <button
                    className='mt-4 w-full rounded-lg bg-indigo-600 py-3 font-bold text-white shadow-lg hover:bg-indigo-700 active:scale-95'
              
                    type='submit'
                >
                    Register
                </button>

            </form>           
        </div>
    )
}

export default Registerr