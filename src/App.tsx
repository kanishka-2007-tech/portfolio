import React, { useState, useEffect, useCallback } from 'react';
import { MotionConfig } from 'motion/react';
import { CityWorld3D } from './components/CityWorld3D';
import { WandCursor } from './components/WandCursor';
import { DistrictBanner } from './components/DistrictBanner';
import { RoomProgressRail } from './components/RoomProgressRail';
import { ManorMap } from './components/ManorMap';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { TechnicalArsenal } from './components/TechnicalArsenal';
import { ExperienceAndAchievements } from './components/ExperienceAndAchievements';
import { CertificationsPage } from './components/CertificationsPage';
import { Hackathons } from './components/Hackathons';
import { FeaturedProjects } from './components/FeaturedProjects';
import { ProjectModal } from './components/ProjectModal';
import { ResumeModal } from './components/ResumeModal';
import { TerminalDrawer } from './components/TerminalDrawer';
import { Footer } from './components/Footer';
import { Project } from './types';

export default function App() {
  const [isCertificationsPage, setIsCertificationsPage] = useState(
    () => window.location.pathname === '/certifications'
  );
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [resumeOpen, setResumeOpen] = useState<boolean>(false);
  const [terminalOpen, setTerminalOpen] = useState<boolean>(false);
  const [mapOpen, setMapOpen] = useState<boolean>(false);
  const [activeSection, setActiveSection] = useState<string>('gate');

  const scrollToRoom = (roomId: string) => {
    document.getElementById(roomId)?.scrollIntoView({ behavior: 'smooth' });
  };

  const openCertificationsPage = () => {
    window.history.pushState({}, '', '/certifications');
    setIsCertificationsPage(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const closeCertificationsPage = () => {
    window.history.pushState({}, '', '/');
    setIsCertificationsPage(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scrollToContact = () => scrollToRoom('contact');

  const handleDistrictChange = useCallback((districtId: string) => {
    setActiveSection(districtId);
  }, []);

  useEffect(() => {
    const handlePopState = () =>
      setIsCertificationsPage(window.location.pathname === '/certifications');
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setTerminalOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  if (isCertificationsPage) {
    return (
      <MotionConfig reducedMotion="user">
        <CityWorld3D />
        <WandCursor />
        <div className="relative z-10">
          <CertificationsPage onBack={closeCertificationsPage} />
        </div>
      </MotionConfig>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col relative overflow-x-clip">
        {/* Live 3D Multi-City WebGL World driven by scroll + pointer */}
        <CityWorld3D onActiveDistrictChange={handleDistrictChange} />

        {/* Glowing Lighting Wand Cursor */}
        <WandCursor />

        {/* Fixed Frosted Header */}
        <Header
          onOpenResume={() => setResumeOpen(true)}
          onScrollToContact={scrollToContact}
          onOpenCertifications={openCertificationsPage}
          onOpenTerminal={() => setTerminalOpen(true)}
          onOpenMap={() => setMapOpen(true)}
          activeSection={activeSection}
        />

        {/* Right-edge 3D Transit Rail */}
        <RoomProgressRail activeSection={activeSection} onSelectRoom={scrollToRoom} />

        {/* District Border Transition Toast */}
        <DistrictBanner activeSection={activeSection} />

        {/* Spatial Chapter Walkthrough */}
        <main className="relative z-10 flex-grow w-full">
          {/* 01 · Skyline Gate */}
          <Hero onOpenResume={() => setResumeOpen(true)} />

          {/* 02 · Forge District */}
          <TechnicalArsenal />

          {/* 03 · Neo Gallery Quarter */}
          <FeaturedProjects
            onSelectProject={(project) => setSelectedProject(project)}
            onViewAllProjects={() => scrollToRoom('work')}
          />

          {/* 04 · Chronicle Spire */}
          <ExperienceAndAchievements />

          {/* 05 · Arena Citadel */}
          <Hackathons />
        </main>

        {/* 06 · Dawn Observatory */}
        <div className="relative z-10">
          <Footer onOpenResume={() => setResumeOpen(true)} />
        </div>

        {/* Interactive City Transit Map */}
        <ManorMap
          isOpen={mapOpen}
          activeSection={activeSection}
          onClose={() => setMapOpen(false)}
          onSelectRoom={scrollToRoom}
        />

        {/* Modals */}
        <ProjectModal project={selectedProject} onClose={() => setSelectedProject(null)} />
        <ResumeModal isOpen={resumeOpen} onClose={() => setResumeOpen(false)} />
        <TerminalDrawer
          isOpen={terminalOpen}
          onClose={() => setTerminalOpen(false)}
          onOpenResume={() => {
            setTerminalOpen(false);
            setResumeOpen(true);
          }}
          onScrollToContact={() => {
            setTerminalOpen(false);
            scrollToContact();
          }}
        />
      </div>
    </MotionConfig>
  );
}
