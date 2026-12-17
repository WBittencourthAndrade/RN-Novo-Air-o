import { useCallback, useEffect, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { Preloader } from './components/Preloader';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { ScheduleSection } from './components/ScheduleSection';
import { PackingSection } from './components/PackingSection';
import { CharadaSection } from './components/CharadaSection';
import { RetrospectiveSection } from './components/RetrospectiveSection';
import { TeamSection } from './components/TeamSection';
import { Footer } from './components/Footer';
import { StoriesPlayer } from './components/stories/StoriesPlayer';
import { EVENT_INFO, STORIES } from './data/eventData';
import { storyAudio } from './utils/storyAudioEngine';

const RETRO_UNLOCK_STORAGE_KEY = 'rn-off-duty-2026-retro-unlocked';
const RETRO_UNLOCK_MS = new Date(EVENT_INFO.retroUnlockISO).getTime();

function readInitialRetroUnlocked(): boolean {
  if (Date.now() >= RETRO_UNLOCK_MS) return true;
  if (typeof window === 'undefined') return false;
  try {
    return window.sessionStorage.getItem(RETRO_UNLOCK_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

export function App() {
  const [loading, setLoading] = useState(true);
  const [isRetroUnlocked, setIsRetroUnlocked] = useState<boolean>(
    readInitialRetroUnlocked
  );
  const [storiesOpen, setStoriesOpen] = useState(false);
  const [storiesStartIndex, setStoriesStartIndex] = useState(0);
  const [lastStoryIndex, setLastStoryIndex] = useState(0);
  const [viewedIds, setViewedIds] = useState<Set<number>>(() => new Set());

  const handleFinishPreloader = useCallback(() => {
    setLoading(false);
  }, []);

  const handleUnlockByTimer = useCallback(() => {
    setIsRetroUnlocked(true);
  }, []);

  const handleUnlockWithCode = useCallback(() => {
    try {
      window.sessionStorage.setItem(RETRO_UNLOCK_STORAGE_KEY, 'true');
    } catch {
      // Ignore restricted sessionStorage environments
    }
    setIsRetroUnlocked(true);
  }, []);

  // Automatically unlock at 18/12/2026 14:00 (Manaus/AM)
  useEffect(() => {
    if (isRetroUnlocked) return;
    if (Date.now() >= RETRO_UNLOCK_MS) {
      setIsRetroUnlocked(true);
      return;
    }
    const id = window.setInterval(() => {
      if (Date.now() >= RETRO_UNLOCK_MS) {
        setIsRetroUnlocked(true);
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [isRetroUnlocked]);

  // Warm Story 01's preview URL only once the page and Retrospective are unlocked
  useEffect(() => {
    if (loading || !isRetroUnlocked) return;
    storyAudio.warmTrack(STORIES[0]);
  }, [loading, isRetroUnlocked]);

  const handleOpenStories = useCallback(
    (startIndex = 0) => {
      if (!isRetroUnlocked) {
        document
          .getElementById('retrospectiva')
          ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
      const safeIdx = Math.max(0, Math.min(STORIES.length - 1, startIndex));
      // Unlock AudioContext + persistent hidden <audio> decks inside the user click gesture
      storyAudio.unlock(STORIES[safeIdx]);
      setStoriesStartIndex(safeIdx);
      setStoriesOpen(true);
    },
    [isRetroUnlocked]
  );

  const handleCloseStories = useCallback(() => {
    setStoriesOpen(false);
  }, []);

  const handleStoryIndexChange = useCallback((idx: number) => {
    setLastStoryIndex(idx);
    setViewedIds((prev) => {
      const id = idx + 1;
      if (prev.has(id)) return prev;
      const next = new Set(prev);
      next.add(id);
      return next;
    });
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div id="topo" className="min-h-screen bg-[#FAF7F2] text-[#1E2A3E] flex flex-col">
        <Preloader visible={loading} onFinish={handleFinishPreloader} />

        <Header onOpenStories={() => handleOpenStories(0)} />

        <main className="flex-1">
          <HeroSection
            onOpenStories={() => handleOpenStories(0)}
            suspendVideo={storiesOpen}
            ready={!loading}
          />

          <ScheduleSection />

          <PackingSection />

          <CharadaSection />

          <RetrospectiveSection
            onOpenStories={handleOpenStories}
            viewedIds={viewedIds}
            lastIndex={lastStoryIndex}
            isUnlocked={isRetroUnlocked}
            onUnlockWithCode={handleUnlockWithCode}
            onUnlockByTimer={handleUnlockByTimer}
          />

          <TeamSection />
        </main>

        <Footer onOpenStories={() => handleOpenStories(0)} />

        <StoriesPlayer
          isOpen={storiesOpen && isRetroUnlocked}
          initialIndex={storiesStartIndex}
          onClose={handleCloseStories}
          onIndexChange={handleStoryIndexChange}
        />
      </div>
    </MotionConfig>
  );
}

export default App;
