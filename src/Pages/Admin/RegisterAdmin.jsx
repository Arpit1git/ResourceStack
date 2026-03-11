
import Registerr from '../../components/Registration/Registerr.jsx'

export const RegisterAdmin = () => {
    const API_URL = import.meta.env.VITE_API_URL ;
  return (
      <Registerr endpoint={`${API_URL}/api/admin/invite/complete-registration`}  />
  )
}

