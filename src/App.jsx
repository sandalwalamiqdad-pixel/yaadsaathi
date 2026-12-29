import { BrowserRouter, Route, Routes } from 'react-router-dom'
import './App.css'
import Layout from './components/Layout.jsx'
import LanguageProvider from './i18n/LanguageProvider.jsx'
import About from './pages/About.jsx'
import Caregiver from './pages/Caregiver.jsx'
import Help from './pages/Help.jsx'
import Join from './pages/Join.jsx'
import LostCard from './pages/LostCard.jsx'
import Music from './pages/Music.jsx'
import MyDay from './pages/MyDay.jsx'
import MyFamily from './pages/MyFamily.jsx'
import NotFound from './pages/NotFound.jsx'
import Support from './pages/Support.jsx'
import Today from './pages/Today.jsx'

export default function App() {
  return (
    <LanguageProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<Today />} />
            <Route path="/day" element={<MyDay />} />
            <Route path="/family" element={<MyFamily />} />
            <Route path="/music" element={<Music />} />
            <Route path="/help" element={<Help />} />
            <Route path="/lost" element={<LostCard />} />
            <Route path="/caregiver" element={<Caregiver />} />
            <Route path="/support" element={<Support />} />
            <Route path="/about" element={<About />} />
            <Route path="/join" element={<Join />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </LanguageProvider>
  )
}
