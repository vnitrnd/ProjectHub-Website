import {BrowserRouter, Route, Routes} from 'react-router-dom';
import {MotionConfig} from 'motion/react';
import {MenuProvider} from './context/MenuContext';
import {Navbar} from './components/Navbar';
import {Footer} from './components/Footer';
import {HomePage} from './pages/HomePage';
import {ProjectsPage} from './pages/ProjectsPage';
import {ProjectDetailPage} from './pages/ProjectDetailPage';
import {NotFoundPage} from './pages/NotFoundPage';

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <MenuProvider>
        <BrowserRouter>
          <div className="min-h-screen flex flex-col bg-[#FBFBFD] text-[#1D1D1F]">
            <Navbar />
            <div className="flex-1">
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/projects" element={<ProjectsPage />} />
                <Route path="/projects/:slug" element={<ProjectDetailPage />} />
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </div>
            <Footer />
          </div>
        </BrowserRouter>
      </MenuProvider>
    </MotionConfig>
  );
}
