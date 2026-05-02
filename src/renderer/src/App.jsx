import { HashRouter, Routes, Route } from 'react-router-dom'
import { Landing } from './pages/Landing'
import { DevDashboard } from './pages/dev/DevDashboard'
import { BizDashboard } from './pages/biz/BizDashboard'

function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/dev" element={<DevDashboard />} />
        <Route path="/biz" element={<BizDashboard />} />
      </Routes>
    </HashRouter>
  )
}

export default App
