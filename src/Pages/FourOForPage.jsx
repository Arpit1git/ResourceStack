

import { Link } from 'react-router-dom';
import PageNotFoundImage from '../components/PageNotFoundImage/PageNotFoundImage.jsx'; 

const NotFound = () => {
  return (
    // Centering Container
    <div className="flex flex-col items-center justify-center min-h-screen bg-slate-900 text-white p-4">
      
     
      <div className="w-full max-w-2xl">
          <PageNotFoundImage />
      </div>

      {/* Navigation Button */}
      <Link to="/">
        <button className="mt-8 px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-full transition-transform active:scale-95 shadow-lg shadow-blue-500/50">
           Go Back Home
        </button>
      </Link>

    </div>
  )
}

export default NotFound;