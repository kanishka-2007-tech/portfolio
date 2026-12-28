import React, { useState, useEffect, useCallback } from 'react';
import { MotionConfig, motion } from 'motion/react';
import { CityWorld3D } from './components/CityWorld3D';
import { WandCursor } from './components/WandCursor';
import { WizardIntroGate } from './components/WizardIntroGate';
import { DimensionPortal } from './components/DimensionPortal';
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
import { Footer } from './components/Footer';
import { Project } from './types';

export default function App() {
  const [isCertificationsPage, setIsCertificationsPage] = useState(
    () => window.location.pathname === '/certifications'
  );
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [resumeOpen, setResumeOpen] = useState<boolean>(false);
  const [mapOpen, setMapOpen] = useState<boolean>(false);
  const [activeSection, setActiveSection] = useState<string>('gate');
  const [warpDistrictId, setWarpDistrictId] = useState<string | null>(null);
  const [showIntroLetter, setShowIntroLetter] = useState<boolean>(
    () => window.location.pathname !== '/certifications'
  );

  const enterDimension = useCallback((roomId: string) => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      document.getElementById(roomId)?.scrollIntoView({ behavior: 'auto' });
      return;
    }
    setWarpDistrictId(roomId);
    window.dispatchEvent(new CustomEvent('dimension-warp', { detail: { roomId } }));
  }, []);

  const handleWarpMidpoint = useCallback((roomId: string) => {
    const el = document.getElementById(roomId);
    if (el) {
      el.scrollIntoView({ behavior: 'auto', block: 'start' });
    }
    setActiveSection(roomId);
    window.dispatchEvent(new CustomEvent('dimension-warp', { detail: { roomId } }));
  }, []);

  const handleWarpComplete = useCallback(() => {
    setWarpDistrictId(null);
  }, []);

  const openCertificationsPage = () => {
    window.history.pushState({}, '', '/certifications');
    setIsCertificationsPage(true);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const closeCertificationsPage = () => {
    window.history.pushState({}, '', '/');
    setShowIntroLetter(false);
    setIsCertificationsPage(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const scrollToContact = () => enterDimension('contact');

  const handleDistrictChange = useCallback((districtId: string) => {
    setActiveSection(districtId);
  }, []);

  useEffect(() => {
    const handlePopState = () =>
      setIsCertificationsPage(window.location.pathname === '/certifications');
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  if (isCertificationsPage) {
    return (
      <MotionConfig reducedMotion="user">
        <WandCursor />
        <CertificationsPage onBack={closeCertificationsPage} />
      </MotionConfig>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col relative overflow-x-clip">
        {/* Live 3D Hogwarts Corridor WebGL World driven by scroll + pointer */}
        <CityWorld3D onActiveDistrictChange={handleDistrictChange} />

        {/* Glowing Lighting Wand Cursor */}
        <WandCursor />

        {/* Vintage Hogwarts-style Sealed Letter Entrance */}
        {showIntroLetter && (
          <WizardIntroGate onEnter={() => setShowIntroLetter(false)} />
        )}

        {/* Fixed Frosted Header */}
        <Header
          onOpenResume={() => setResumeOpen(true)}
          onScrollToContact={scrollToContact}
          onOpenCertifications={openCertificationsPage}
          onOpenMap={() => setMapOpen(true)}
          onSelectRoom={enterDimension}
          activeSection={activeSection}
        />

        {/* Right-edge 3D Transit Rail */}
        <RoomProgressRail activeSection={activeSection} onSelectRoom={enterDimension} />

        {/* District Border Transition Toast */}
        <DistrictBanner activeSection={activeSection} />

        {/* 3D Dimensional Portal Warp Overlay */}
        <DimensionPortal
          targetDistrictId={warpDistrictId}
          onMidpoint={handleWarpMidpoint}
          onComplete={handleWarpComplete}
        />

        {/* Spatial Hogwarts Corridor Walkthrough */}
        <motion.main
          animate={
            warpDistrictId
              ? { scale: 0.92, opacity: 0.25, filter: 'blur(6px)' }
              : { scale: 1, opacity: 1, filter: 'blur(0px)' }
          }
          transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
          className="relative z-10 flex-grow w-full origin-center"
        >
          {/* 01 · The Great Entrance */}
          <Hero
            onOpenResume={() => setResumeOpen(true)}
            onEnterDimension={enterDimension}
            onEnterDiagonAlley={openCertificationsPage}
          />

          {/* 02 · Potions & Charms Wing */}
          <TechnicalArsenal />

          {/* 03 · The Grand Gallery */}
          <FeaturedProjects
            onSelectProject={(project) => setSelectedProject(project)}
            onViewAllProjects={() => enterDimension('work')}
          />

          {/* 04 · Chronicle Hall */}
          <ExperienceAndAchievements />

          {/* 05 · The Duelling Arena */}
          <Hackathons />
        </motion.main>

        {/* 06 · The Owlery Tower */}
        <div className="relative z-10">
          <Footer onOpenResume={() => setResumeOpen(true)} />
        </div>

        {/* Interactive Marauder's Floor Plan */}
        <ManorMap
          isOpen={mapOpen}
          activeSection={activeSection}
          onClose={() => setMapOpen(false)}
          onSelectRoom={enterDimension}
        />

        {/* Modals */}
        <ProjectModal project={selectedProject} onClose={() => setSelectedProject(null)} />
        <ResumeModal isOpen={resumeOpen} onClose={() => setResumeOpen(false)} />
      </div>
    </MotionConfig>
  );
}
