import LogicPyq from '../components/Pyq/LogicPyq.jsx';
import AdminHandleSubjects from '../components/Admin/AdminHandleSubjects.jsx'

const Pyq = () => {

   const API_URL = import.meta.env.VITE_API_URL

  return (
   <>
     {/* 1. Removed 'border-3 border-amber-300'
        2. Changed 'min-w-screen' to 'w-full' to prevent horizontal scrolling
        3. Removed 'py-12' (padding) if you want it to sit flush with the navbar, 
           or keep it if you want spacing. I reduced it to 'py-6' for better balance.
     */}
     <div className="flex flex-col w-full h-full py-6 gap-8">

            <LogicPyq url={`${API_URL}/api/read/pyq`} doc='Pyq' />

            {/* <AdminHandleSubjects/> */}
            
     </div>
   </>
  )
}

export default Pyq