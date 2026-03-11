import { Layers, Notebook, Moon, Sun, House, Files  } from 'lucide-react';
import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../Context/AuthContext.jsx';

const NavItem = ({ icon, label, colorClass, path }) => {
  return (
    <div className={`group relative flex items-center justify-center cursor-pointer transition-transform duration-300 active:scale-95 ${colorClass}`}>
      <Link to={path}>{icon}</Link>
      <span className="absolute top-full mt-3 px-2 py-1 bg-slate-800 text-white text-xs rounded-md opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-50">
        {label}
      </span>
    </div>
  );
};

const NavBar = ({ toggleTheme, currentTheme }) => {

  const location = useLocation();
  const isDark = currentTheme === 'gray';
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { user, logOut } = useAuth();

  const handleUserMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };


  const navBgColor = isDark 
    ? 'bg-slate-950/80 backdrop-blur-md text-slate-100' 
    : 'bg-gray-50/80 backdrop-blur-md text-slate-800';
    

  const btnBgColor = isDark 
    ? 'bg-slate-800 hover:bg-slate-700 text-yellow-400' 
    : 'bg-white hover:bg-gray-100 text-orange-500 shadow-sm';

  const menuBg = isDark ? 'bg-slate-900 text-slate-200 border border-slate-800' : 'bg-white text-gray-800 border border-gray-100 shadow-lg';
  const itemHover = isDark ? 'hover:bg-slate-800' : 'hover:bg-gray-50';

  const defaultImg = 'https://img.freepik.com/free-vector/user-circles-set_78370-4704.jpg';
  const showImage = user?.profilePic && user.profilePic !== defaultImg
  const intialUserProfile = user?.username ? user.username[0].toUpperCase() : 'G';

 

  const navigate = useNavigate();
  

  const handleLogout = async () => {
      try {
          if(user?.email) {
            await fetch('http://localhost:3000/api/logout', {
              method:'POST',
              headers:{'Content-Type':'application/json'},
              body:JSON.stringify({email:user.email}),
            });
          }

          navigate("/Login");


       } catch (error) {
          console.log("Network error", error);
       }
       logOut();
  }

  const iconColor = (path) => location.pathname === path 
        ? "text-indigo-500 scale-110 drop-shadow-sm"
        : "text-slate-400 hover:text-indigo-400";

  return (
    // 🟢 UPDATED: Sticky, blurred, and w-full
    <div className={`
        w-full h-16 px-8 flex items-center justify-between 
        transition-all duration-300 ease-in-out
        ${navBgColor} sticky top-0 z-40
    `}>
        
       {/* LEFT SIDE */}
       <div className='text-xl font-black tracking-wider cursor-pointer bg-linear-to-r from-indigo-500 to-purple-500 bg-clip-text text-transparent'> 
          Logo 
       </div>

       {/* MIDDLE */}
       <div className='flex gap-12'>
          <NavItem icon={<House size={22} />} label="Home" colorClass={iconColor('/')} path='/' />
          {/* <NavItem icon={<Layers size={22} />} label="PYQ"  colorClass={iconColor('/Pyq')} path='/Pyq' />
          <NavItem icon={<Notebook size={22} />} label="Notes" colorClass={iconColor('/Notes')} path='/Notes' /> */}
          <NavItem icon={  <Files />} label="Resource" colorClass={iconColor('/resources')} path='/res' />
       </div>
 
       {/* RIGHT SIDE */}
       <div className='flex items-center gap-5'>
          
          {
            user==null && (
              <Link to="/Login" className="text-sm font-semibold hover:text-indigo-500 transition-colors">
            SignIn
          </Link>
            )
          }

          {/* Theme Toggle - No Border */}
          <button 
            className={`${btnBgColor} flex items-center justify-center h-10 w-10 rounded-full transition-all active:scale-90`}
            onClick={toggleTheme}
          >
             {isDark ? <Moon size={20} /> : <Sun size={20} />}
          </button>    

          {/* USER MENU */}
          <div className="relative">
            
             <button
                 onClick={handleUserMenu}
                 className="h-10 w-10 rounded-full overflow-hidden flex items-center justify-center cursor-pointer hover:opacity-80 transition-opacity shadow-sm bg-indigo-100 text-indigo-700 font-bold"
             >
             {showImage ? (<img className="w-full h-full object-cover" src={user.profilePic} alt="Profile" />) : (<span>{intialUserProfile}</span>)}
             </button>

             {isMenuOpen && (
                 <div className={`absolute right-0 mt-4 w-48 rounded-xl overflow-hidden ${menuBg} animate-in fade-in slide-in-from-top-2 duration-200`}>
                     <div className="p-1">
                        <Link to={'/Profile'}>
                            <button className={`w-full text-left px-4 py-2.5 text-sm font-medium rounded-lg transition-colors ${itemHover}`}>
                                Manage Profile
                            </button>
                        </Link>
                        <button 
                            onClick={handleLogout}
                            className={`w-full text-left px-4 py-2.5 text-sm font-medium text-red-500 rounded-lg transition-colors ${itemHover} active:scale-95`}
                        >
                            Logout
                        </button>
                     </div>
                 </div>
             )}
          </div>

       </div>

    </div>
  )
}

export default NavBar;