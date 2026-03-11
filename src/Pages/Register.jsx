import Registerr from '../components/Registration/Registerr.jsx'

const Register = () => {
   const API_URL = import.meta.env.VITE_API_URL
  return (
  <Registerr  endpoint={`${API_URL}/api/register`}  />
  )
}

export default Register