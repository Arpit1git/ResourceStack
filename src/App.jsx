import Login from './components/Login/Login.jsx';
import { Route,Routes } from 'react-router-dom';
import Register from './Pages/Register.jsx';
import Home from './Pages/Home.jsx';
import Pyq from './Pages/Pyq.jsx';
import  Notes from './Pages/Notes.jsx';
import UserProfile from './Pages/UserProfile.jsx';
import Layout from '../src/components/LayOut/MainLyOut/Layout.jsx';
import  NotFound from './Pages/FourOForPage.jsx';
import  UserLayout from '../src/components/LayOut/UserProfileLyout/UserLayout.jsx';
import {Admin} from './components/Admin/Admin.jsx';
import SubjectPyqPage from './Pages/SubjectPyqPage.jsx';
import SubjectNotePage from './Pages/SubjectNotePage.jsx';
import ChangePassword from './Pages/ChangePassword.jsx';
// import {useOnlineStatus} from './components/Hook/useOnlineStatus.jsx';
// import OfflinePage  from './components/OfflinePage/OfflinePage.jsx';
// import AdminComplain from './Pages/Admin/AdminComplain.jsx';
import AdminDashBoard from './Pages/Admin/AdminDashBoard.jsx'
import AdminHandleSubjects from './components/Admin/AdminHandleSubjects.jsx';
import SearchBar from './components/SearchBar/SearchBar.jsx';
import SuperAdminDashboard from './components/SearchBar/SuperAdminDashboard.jsx'
import TaskBySupAdmin from './Pages/Admin/TaskBySuPAdmin.jsx';

import ReportDashboard from './Pages/Admin/ReportDashboard.jsx'
// Admin 

import AdminVerify from './Pages/Admin/VerifyPyq.jsx';
import {SendemailAdmin} from './Pages/Admin/SendemailAdmin.jsx';
import {RegisterAdmin}  from './Pages/Admin/RegisterAdmin.jsx';
import  SearchNotes from './Pages/Resources.jsx';


function App() {
 
  // const isOnline = useOnlineStatus();

  // if(!isOnline){
  //   return <OfflinePage />;
  // }

  return (
    <>
   
 

   <Routes>

    
      <Route  path='/Login'  element={<Login/>} />

      <Route path='/register' element={<Register/>} />
      <Route path='/User'  element={<UserProfile/>}  />

    <Route element={<Layout/>}>
          <Route path='/'        element={<Home/>} />
          <Route path='/Notes'   element={<Notes/>}/>
          <Route path='/Pyq'     element={<Pyq/>} />     
          <Route path='/res'     element={<SearchNotes/>}/> 
    </Route>


     <Route path='/Profile'                          element={<UserLayout/>}/>
     <Route path='/uploadData'                       element={<Admin/>}/>
     <Route path ='/Pyq/:subject/:semester'          element= {<SubjectPyqPage/>}/>
     <Route path ='/Note/:subject/:semester'         element= {<SubjectNotePage/>}/>
     <Route path='*' element={< NotFound/>}  />

     <Route path ='/changePassword'                   element={<ChangePassword/>}  />
     
      
     <Route path='/Admin/AdminVerify'               element={<AdminVerify/>}/>
     <Route path='/AdminDashBoard'                  element={<AdminDashBoard/>}/>
     <Route path='/Admin/handleComplainpage'        element={<AdminDashBoard/>}/>
     <Route path='/Admin/SendEmailToAdmin'          element={<SendemailAdmin/>}/>
     <Route path='/admin/complete-registration'     element={<RegisterAdmin/>}/>
     <Route path='/Admin/adSubject'                 element={<AdminHandleSubjects/>}/>
     <Route path='/searchAdmin'                     element={<SearchBar/>}/>
     <Route path='/admin/assign-task'               element={< TaskBySupAdmin />}/>
     <Route path='/admin/SuperAdminDashboard'       element={<SuperAdminDashboard/>}/>
     <Route path="/Admin/reports"                   element={<ReportDashboard />} />

   </Routes>


    </>
  )
}

export default App

// // zxz@dev16952