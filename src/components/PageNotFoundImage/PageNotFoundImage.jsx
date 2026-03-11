// components/PageNotFoundImage.jsx
const PageNotFoundImage = () => {
  return (
    <svg 
      width="100%" 
      height="100%" 
      viewBox="0 0 800 600" 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg"
      className="max-w-2xl w-full h-auto" // Tailwind responsive classes
    >
      <rect width="800" height="600" fill="#111827"/>
      <g opacity="0.1">
        <path d="M799.5 599.5H0.5V0.5H799.5V599.5Z" stroke="#374151"/>
        <path d="M100.5 0.5V599.5" stroke="#374151"/>
        <path d="M200.5 0.5V599.5" stroke="#374151"/>
        <path d="M300.5 0.5V599.5" stroke="#374151"/>
        <path d="M400.5 0.5V599.5" stroke="#374151"/>
        <path d="M500.5 0.5V599.5" stroke="#374151"/>
        <path d="M600.5 0.5V599.5" stroke="#374151"/>
        <path d="M700.5 0.5V599.5" stroke="#374151"/>
        <path d="M0.5 100.5H799.5" stroke="#374151"/>
        <path d="M0.5 200.5H799.5" stroke="#374151"/>
        <path d="M0.5 300.5H799.5" stroke="#374151"/>
        <path d="M0.5 400.5H799.5" stroke="#374151"/>
        <path d="M0.5 500.5H799.5" stroke="#374151"/>
      </g>
      <text x="400" y="250" textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight="bold" fontSize="150" fill="#3B82F6" stroke="#1E40AF" strokeWidth="4">404</text>
      <g id="robot_dark">
        <path d="M420 340L380 340L370 360L430 360L420 340Z" fill="#4B5563" stroke="#1F2937" strokeWidth="2"/>
        <rect x="380" y="360" width="40" height="50" rx="5" fill="#6B7280" stroke="#1F2937" strokeWidth="2"/>
        <circle cx="390" cy="375" r="5" fill="#9CA3AF" stroke="#1F2937" strokeWidth="2"/>
        <circle cx="410" cy="375" r="5" fill="#9CA3AF" stroke="#1F2937" strokeWidth="2"/>
        <path d="M395 390C395 390 400 395 405 390" stroke="#1F2937" strokeWidth="2" strokeLinecap="round"/>
        <path d="M375 365L360 380" stroke="#6B7280" strokeWidth="2" strokeLinecap="round"/>
        <path d="M425 365L440 380" stroke="#6B7280" strokeWidth="2" strokeLinecap="round"/>
        <circle cx="395" cy="335" r="3" fill="#EF4444"/>
        <path d="M350 440C350 440 370 420 400 420C430 420 450 440 450 440" stroke="#3B82F6" strokeWidth="2" strokeLinecap="round"/>
        <path d="M360 450C360 450 375 435 400 435C425 435 440 450 440 450" stroke="#3B82F6" strokeWidth="2" strokeLinecap="round"/>
      </g>
      <text x="400" y="500" textAnchor="middle" fontFamily="Arial, sans-serif" fontSize="32" fill="#E5E7EB">Oops! Page Not Found.</text>
    </svg>
  )
}

export default PageNotFoundImage;