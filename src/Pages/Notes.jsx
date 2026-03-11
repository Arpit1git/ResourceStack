import LogicPyq from '../components/Pyq/LogicPyq.jsx';

const Notes = () => {
   
     const API_URL = import.meta.env.VITE_API_URL;

  return (
       // 1. Removed 'border-3 border-amber-300'
       // 2. Changed 'min-w-screen' to 'w-full'
       // 3. Changed 'min-h-screen' to 'h-full' so it fits the layout container perfectly
       <div className="flex flex-col w-full h-full py-6 gap-8">
             
        <LogicPyq url={`${API_URL}/api/read/Note`} doc='Note' />

       </div>
    
  )
}

export default Notes