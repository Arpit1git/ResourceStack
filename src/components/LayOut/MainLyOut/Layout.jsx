import { useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import NavBar from '../../NavBar/NavBar.jsx';
import { TextAlignJustify, Download, HandHeart } from 'lucide-react';

const SidebarItem = ({ icon, label, isOpen, onClick, currentTheme, handleClick }) => {
    const isDark = currentTheme === 'gray';
    
    // 🟢 UPDATED: Hover states to pop against the new backgrounds
    const itemClass = isDark 
        ? "text-slate-400 hover:bg-indigo-500/20 hover:text-indigo-300" 
        : "text-slate-500 hover:bg-indigo-50 hover:text-indigo-600";

    return (
        <button 
            onClick={onClick}
            className={`
                flex items-center gap-4 p-3 mx-2 rounded-xl transition-all duration-300 group
                ${itemClass}
                ${!isOpen ? 'justify-center' : ''} 
            `}
        >
            <div onClick={handleClick} className="transition-transform duration-300 group-hover:scale-110">
                {icon}
            </div>

            <span className={`whitespace-nowrap overflow-hidden transition-all duration-300 origin-left font-medium text-sm ${isOpen ? 'w-auto opacity-100 ml-2' : 'w-0 opacity-0'}`}>
                {label}
            </span>

            {!isOpen && (
                <div className={`absolute left-16 px-3 py-1.5 rounded-md opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-50 text-xs font-semibold shadow-xl backdrop-blur-md
                    ${isDark ? 'bg-slate-800 text-white' : 'bg-white text-slate-800 border border-slate-100'}
                `}>
                    {label}
                </div>
            )}
        </button>
    )
}

const Layout = () => {

    const navigate = useNavigate();
    const [switchTheme, setSwitchTheme] = useState('gray');
    const [toggleMenu, setToggleMenu] = useState('open'); 

    const handleMenu = () => {
        setToggleMenu(prev => prev === 'open' ? 'close' : 'open');
    }

    const handleClick = () => {
        setSwitchTheme(prev => prev === 'gray' ? 'white' : 'gray');
    }

    const handleContribution =()=>{
       navigate('/uploadData');
    }

    // const handleDownLoad =()=>{
    //     navigate('/');
    // }


    const containerClass = switchTheme === 'gray' ? 'bg-[#020617] text-slate-200' : 'bg-slate-100 text-slate-800';
    
    // Added 'shadow-xl' to sidebar in light mode for separation without border
    const sideBarClass = switchTheme === 'gray' ? 'bg-slate-900 text-slate-400' : 'bg-white text-slate-600 shadow-xl shadow-slate-200/50';
    
    const isMenuOpen = toggleMenu === 'open';

    return (
        <div className={`flex min-h-screen w-full transition-colors duration-500 ${containerClass}`}>
            
            {/* --- SIDEBAR --- */}
            <div 
                className={`
                    sticky top-0 h-screen z-50
                    transition-all duration-300 ease-in-out flex flex-col
                    ${sideBarClass}
                    ${isMenuOpen ? 'w-64' : 'w-20'} 
                    shrink-0 
                `}
            >
                {/* Header / Toggle Button */}
                <div className={`flex items-center justify-center h-20 mb-2`}>
                    <button 
                        onClick={handleMenu} 
                        className={`p-2.5 rounded-xl cursor-pointer active:scale-95 transition-all duration-300 
                            ${switchTheme === 'gray' 
                                ? 'hover:bg-slate-800 text-indigo-400 bg-slate-800/50' 
                                : 'hover:bg-indigo-50 text-indigo-600 bg-slate-50'}
                        `}
                    >
                        <TextAlignJustify size={24} strokeWidth={2} />
                    </button> 
                </div>

                {/* Menu Items */}
                <div className="flex flex-col gap-2 px-1">
                    {/* <SidebarItem icon={<Download size={22} />} label="Download" isOpen={isMenuOpen} currentTheme={switchTheme} onClick={handleDownLoad} /> */}
                    <SidebarItem icon={<HandHeart size={22} />} label="Contribute" isOpen={isMenuOpen} currentTheme={switchTheme} onClick={handleContribution} />
                </div>
            </div>

            {/* --- MAIN CONTENT --- */}
            <div className="flex-1 min-h-screen transition-all duration-300 ease-in-out overflow-x-hidden relative flex flex-col">
                
                <NavBar 
                    toggleTheme={handleClick}  
                    currentTheme={switchTheme} 
                />
                
                <div className="p-6 md:p-8 flex-1">
                    <Outlet /> 
                </div>
            </div>
            
        </div>
    )
}

export default Layout;