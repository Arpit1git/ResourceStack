import React from 'react';
// import UserMenu from '../components/User/UserMenu.jsx';
import Todo from '../components/Todo_List/Todo.jsx'

const Home = ({ currentTheme }) => {

    return (
      
        <div className='w-full'>
            
          
            <Todo currentTheme={currentTheme} />
         
        </div>
    )
}

export default Home;