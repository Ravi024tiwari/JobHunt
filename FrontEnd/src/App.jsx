import './App.css'
import { Outlet } from 'react-router-dom'
import Navbar from './components/LayOut/Navbar.jsx'
import { Toaster } from 'sonner'


import { useFetchMyApplications } from './Hooks/useFetchMyApplications'

const ApplicationLoader = () => {
  const { user } = useSelector((state) => state.auth);
  // Hook ko yahaan call karein
  // Yeh check karega ki user hai ya nahi, aur data fetch karega
  useFetchMyApplications(); 
  
  return null; // Yeh kuch bhi render nahi karta
};

function App() {

  return (
    <>
     <div className="app-container">
      {/* Navbar sabhi pages par dikhegi */}
      <Navbar />

      {/* Pages (jaise HomePage, LoginPage) yahaan render honge */}
      <main className="container mx-auto px-4 py-8">
        <Outlet />
      </main>
      <Toaster richColors position="bottom-right" /> {/**its a position of toast we see on the ui when change */}
      
      {/* Footer (Hum baad mein add kar sakte hain) */}
      {/* <Footer /> */}
    </div>
    </>
  )
}

export default App
