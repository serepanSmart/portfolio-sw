import { lazy, Suspense, useEffect, useMemo } from 'react';

import { Chat } from '@/components/features/chat/chat';
import { Footer } from '@/components/features/footer/footer';
import { Header } from '@/components/features/header/header';
import { Hero } from '@/components/features/hero/hero';
import { Loader } from '@/components/ui/loader/loader';
import { Resizer } from '@/components/ui/resizer/resizer';
import { ScrollToTop } from '@/components/ui/scroll-to-top/scroll-to-top';
import { StarField } from '@/components/ui/star-field/star-field';
import { WorldPane } from '@/components/world/world-pane';
import { useSectionSpy } from '@/hooks';
import { useLayoutStore } from '@/stores';
import { cssVars } from '@/utils/css-vars';

import styles from '@/app.module.css';

const lazySection = <K extends string>(
  load: () => Promise<Record<K, React.ComponentType>>,
  name: K
): React.LazyExoticComponent<React.ComponentType> =>
  lazy(() => load().then((m) => ({ default: m[name] })));

const About = lazySection(
  () => import('@/components/features/about/about'),
  'About'
);
const Skills = lazySection(
  () => import('@/components/features/skills/skills'),
  'Skills'
);
const Experience = lazySection(
  () => import('@/components/features/experience/experience'),
  'Experience'
);
const Clients = lazySection(
  () => import('@/components/features/clients/clients'),
  'Clients'
);
const Portfolio = lazySection(
  () => import('@/components/features/portfolio/portfolio'),
  'Portfolio'
);
const Certifications = lazySection(
  () => import('@/components/features/certifications/certifications'),
  'Certifications'
);
const Contact = lazySection(
  () => import('@/components/features/contact/contact'),
  'Contact'
);

const Sections = (): React.JSX.Element => {
  useSectionSpy();

  return (
    <Suspense fallback={<Loader />}>
      <About />
      <Skills />
      <Experience />
      <Clients />
      <Portfolio />
      <Certifications />
      <Contact />
    </Suspense>
  );
};

export const App = (): React.JSX.Element => {
  const textMode = useLayoutStore((s) => s.textMode);
  const toggleTextMode = useLayoutStore((s) => s.toggleTextMode);
  const worldHeight = useLayoutStore((s) => s.worldHeight);
  const worldWidth = useLayoutStore((s) => s.worldWidth);

  useEffect(() => {
    document.documentElement.dataset.world = textMode ? 'off' : 'on';
  }, [textMode]);

  const style = useMemo(
    () =>
      cssVars({
        '--world-height-mobile': `${String(worldHeight)}svh`,
        '--world-width': `${String(worldWidth)}vw`,
      }),
    [worldHeight, worldWidth]
  );

  return (
    <div
      className={`${styles.app} ${textMode ? styles.textMode : ''}`}
      style={style}
    >
      {textMode && <StarField />}
      {!textMode && (
        <>
          <aside
            className={styles.world}
            aria-label="Interactive map of the portfolio"
          >
            <WorldPane />
          </aside>
          <Resizer />
        </>
      )}
      <div className={styles.column}>
        <Header />
        <main className={styles.main}>
          {textMode && (
            <button
              type="button"
              className={styles.worldToggle}
              onClick={toggleTextMode}
            >
              Show the 3D spaceport
            </button>
          )}
          <Hero />
          <Sections />
        </main>
        <Footer />
      </div>
      <ScrollToTop />
      <Chat />
    </div>
  );
};
