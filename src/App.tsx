import { useState } from 'react';
import { Navbar } from './components/Navbar';
import { ScrollytellingStage } from './components/ScrollytellingStage';
import { EditorialSections } from './components/EditorialSections';
import { ExperienceModal } from './components/ExperienceModal';

export function App() {
  const [modalOpen, setModalOpen] = useState(false);

  const handleSeeSpecs = () => {
    const specsEl = document.getElementById('specs');
    if (specsEl) {
      specsEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white/90">
      <Navbar onExperienceClick={() => setModalOpen(true)} />
      <main>
        <ScrollytellingStage
          onExperienceClick={() => setModalOpen(true)}
          onSeeSpecsClick={handleSeeSpecs}
        />
        <EditorialSections onExperienceClick={() => setModalOpen(true)} />
      </main>
      <ExperienceModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </div>
  );
}

export default App;
