import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { GlassChevronSection } from './GlassChevronSection';
import { HouseOfIdeas3D } from './HouseOfIdeas3D';
import { Booklet3D } from './Booklet3D';
import { HangingBoards3D } from './HangingBoards3D';
import { JourneyZigzag3D } from './JourneyZigzag3D';
import { ProjectsCarousel3D } from './ProjectsCarousel3D';
import { ViewportCanvas } from './ViewportCanvas';

const PANELS = {
  'about-note': {
    index: 'A NOTE FROM BALA / 001',
    title: 'Curiosity is',
    em: 'the engine.',
    body: 'I like exploring the space where frontend engineering meets visual storytelling — building interfaces that feel responsive, tactile and memorable.',
  },
  'education-panel': {
    index: 'NOTE / 01 · EDUCATION',
    title: 'Learning is',
    em: 'the foundation.',
    body: 'B.Sc. Computer Science at Sacred Heart College of Arts and Science, Dindigul, affiliated with Madurai Kamaraj University.',
  },
  'craft-panel': {
    index: 'NOTE / 02 · APPROACH',
    title: 'Build with',
    em: 'intention.',
    body: 'I like combining clean frontend foundations with thoughtful details, responsive layouts and motion that supports the experience.',
  },
  'future-panel': {
    index: 'NOTE / 03 · WHAT\'S NEXT',
    title: 'Always in',
    em: 'progress.',
    body: 'Growing toward full-stack development, stronger engineering practices and richer interactive web experiences.',
  },
};

const NAV_LINKS = [
  { num: '01', label: 'ABOUT', href: '#about' },
  { num: '02', label: 'NOTES', href: '#notes' },
  { num: '03', label: 'THE HOUSE', href: '#house' },
  { num: '04', label: 'EXPERTISE', href: '#skills' },
  { num: '05', label: 'PROJECTS', href: '#work' },
  { num: '06', label: 'JOURNEY', href: '#journey' },
  { num: '07', label: 'CONTACT', href: '#contact' },
];

const PROJECTS = [
  {
    id: 'portfolio',
    meta: '01 / FEATURED PROJECT',
    kind: 'WEB EXPERIENCE',
    stamp: 'PERSONAL / DIGITAL SPACE',
    bigWord: 'INTER',
    bigEm: 'ACTIVE.',
    title: 'Interactive 3D Developer Portfolio',
    desc: 'A personal digital space exploring motion, 3D scenes, canvas interaction and expressive interface design.',
    stack: ['REACT', 'VITE', 'THREE.JS', 'GSAP'],
    href: 'https://github.com/balamurali/3d-portfolio',
    featured: true,
  },
  {
    id: 'civicai',
    meta: '02 / ACADEMIC PROJECT',
    kind: 'IN DEVELOPMENT',
    stamp: 'SMART CITY / CIVIC TECH',
    bigWord: 'CIVIC',
    bigEm: 'AI.',
    title: 'CivicAI — Smart City Complaint Management',
    desc: 'Citizen-focused complaint submission and tracking flows, with responsive administrative views.',
    stack: ['REACT', 'NODE.JS', 'MONGODB'],
    href: 'https://github.com/balamurali/civicai',
  },
  {
    id: 'todo',
    meta: '03 / WEB APPLICATION',
    kind: 'PRODUCTIVITY',
    stamp: 'PRODUCTIVITY / WEB APP',
    bigWord: 'FOCUS',
    bigEm: 'FLOW.',
    title: 'Todo & Task Management Application',
    desc: 'A responsive task manager with priorities, status controls and quick filtering for everyday productivity.',
    stack: ['REACT', 'NODE.JS', 'MONGODB'],
    href: 'https://github.com/balamurali/todo-management-app',
  },
];

const JOURNEY_ITEMS = [
  {
    period: 'CURRENT',
    title: 'B.Sc. Computer Science',
    sub: 'SACRED HEART COLLEGE OF ARTS AND SCIENCE, DINDIGUL · MKU',
    desc: 'Building a foundation in computer science, programming, software concepts and web technologies.',
    kind: 'EDUCATION',
  },
  {
    period: 'JUN — JUL 2026',
    title: 'Web Development Intern',
    sub: 'OS2 STUDIO · OFFLINE INTERNSHIP',
    desc: 'Hands-on frontend practice with HTML5, CSS3, JavaScript, React.js and responsive web development.',
    kind: 'EXPERIENCE',
  },
  {
    period: '2026',
    title: 'CivicAI Project Exploration',
    sub: 'SMART CITY / CIVIC INNOVATION',
    desc: 'Worked on citizen-facing complaint flows, issue categorization and status-tracking interface concepts.',
    kind: 'PROJECT',
  },
  {
    period: 'ONGOING',
    title: 'Creative Web & Interactive UI',
    sub: 'EXPERIMENT · LEARN · REPEAT',
    desc: 'Exploring modern React patterns, canvas interactions, motion design and full-stack development.',
    kind: 'GROWTH',
  },
];

function SectionHeader({ left, right }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.35 }}
      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
      className="mb-12 flex flex-wrap items-center justify-between gap-4 border-b border-[#171513]/10 pb-4 font-mono text-[11px] uppercase tracking-[0.22em] text-[#6E655B]"
    >
      <span>{left}</span>
      <span className="text-[#F15A24]">{right}</span>
    </motion.div>
  );
}

/* Interactive Spring-Swinging Hanging Note Tag */
function HangingTag({ index, title, action, offsetClass, onOpen }) {
  const [angle, setAngle] = useState(0);
  const dragging = useRef(false);
  const moved = useRef(false);
  const startX = useRef(0);
  const angleRef = useRef(0);
  const rafRef = useRef(0);

  const onPointerDown = (e) => {
    cancelAnimationFrame(rafRef.current);
    dragging.current = true;
    moved.current = false;
    startX.current = e.clientX;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e) => {
    if (!dragging.current) return;
    const dx = e.clientX - startX.current;
    if (Math.abs(dx) > 5) moved.current = true;
    const next = Math.max(-26, Math.min(26, dx * 0.22));
    angleRef.current = next;
    setAngle(next);
  };

  const onPointerUp = () => {
    if (!dragging.current) return;
    dragging.current = false;
    let vel = 0;
    const spring = () => {
      vel = (vel - angleRef.current * 0.085) * 0.86;
      angleRef.current += vel;
      setAngle(angleRef.current);
      if (Math.abs(angleRef.current) > 0.15 || Math.abs(vel) > 0.15) {
        rafRef.current = requestAnimationFrame(spring);
      } else {
        angleRef.current = 0;
        setAngle(0);
      }
    };
    rafRef.current = requestAnimationFrame(spring);
  };

  useEffect(() => () => cancelAnimationFrame(rafRef.current), []);

  return (
    <div className={`flex flex-col items-center ${offsetClass}`}>
      <div className="h-16 w-[1.5px] bg-gradient-to-b from-[#171513]/15 to-[#F15A24]/70 md:h-24" />
      <div className="h-2.5 w-2.5 rounded-full border-2 border-[#C18B3C] bg-[#F7F5EF]" />
      <button
        type="button"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onClick={() => {
          if (!moved.current) onOpen();
        }}
        style={{
          transform: `rotate(${angle.toFixed(2)}deg)`,
          transformOrigin: '50% -10px',
        }}
        className="group relative mt-1 flex w-60 cursor-grab flex-col justify-between rounded-2xl border border-[#171513]/10 bg-[#FCFBF8]/90 p-6 text-left shadow-[0_24px_50px_-20px_rgba(23,21,19,0.18)] backdrop-blur-md transition-colors hover:border-[#F15A24]/50 active:cursor-grabbing"
      >
        <span className="font-mono text-[10px] tracking-[0.2em] text-[#6E655B]">{index}</span>
        <strong className="my-6 block font-display text-3xl leading-[0.95] text-[#171513] transition-colors group-hover:text-[#F15A24]">
          {title}
        </strong>
        <div className="flex items-center justify-between border-t border-[#171513]/10 pt-3 font-mono text-[10px] tracking-[0.18em] text-[#171513]">
          <span>{action}</span>
          <span className="text-[#F15A24]">✳</span>
        </div>
      </button>
    </div>
  );
}

/* Interactive Architectural Door Card */
function ArchitecturalDoor({ room, label, onOpen }) {
  const [open, setOpen] = useState(false);

  return (
    <motion.button
      type="button"
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      onClick={() => {
        setOpen(true);
        onOpen();
        setTimeout(() => setOpen(false), 700);
      }}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      className="group relative flex h-[380px] w-full flex-col justify-between overflow-hidden rounded-t-2xl border-[10px] border-b-0 border-[#5E3A24] bg-[#22160F] p-2 text-left shadow-[0_32px_70px_-24px_rgba(23,21,19,0.28)]"
      style={{ perspective: '1000px' }}
    >
      {/* Warm light shining behind the opening door */}
      <div
        className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-b from-[#FFE6CC] via-[#F5C59A] to-[#D97A42] p-6 text-center transition-opacity duration-500"
        style={{ opacity: open ? 1 : 0.2 }}
      >
        <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#5E3A24]">
          {room}
        </span>
        <span className="mt-2 font-editorial text-2xl italic text-[#2B180E]">Enter →</span>
      </div>

      {/* Swinging Oak Wooden Door Leaf */}
      <div
        className="relative z-10 flex h-full w-full flex-col justify-between rounded-t-lg border border-[#8E5D3C]/40 bg-gradient-to-br from-[#8B5836] via-[#704326] to-[#4F2E1A] p-6 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
        style={{
          transformOrigin: 'left center',
          transform: open ? 'rotateY(-44deg)' : 'rotateY(0deg)',
        }}
      >
        <div className="flex items-center justify-between">
          <span className="rounded-sm border border-[#D4A762]/50 bg-[#3B2314]/60 px-2.5 py-1 font-mono text-[10px] tracking-[0.2em] text-[#F2CE92]">
            {room}
          </span>
        </div>

        {/* Recessed architectural wood paneling */}
        <div className="my-5 flex-1 space-y-4">
          <div className="h-1/2 rounded border border-[#3B2314]/60 bg-[#623A20]/50 shadow-inner" />
          <div className="h-1/2 rounded border border-[#3B2314]/60 bg-[#623A20]/50 shadow-inner" />
        </div>

        {/* Brass doorknob */}
        <span className="absolute right-5 top-1/2 h-4 w-4 -translate-y-1/2 rounded-full bg-gradient-to-br from-[#F3D18E] via-[#C18B3C] to-[#7D551F] shadow-md" />

        <div className="flex items-center justify-between text-[#FBF7F0]">
          <strong className="font-display text-2xl tracking-wide">{label}</strong>
          <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#F2CE92]">
            OPEN ↗
          </span>
        </div>
      </div>
    </motion.button>
  );
}

export function PortfolioNavigation({ revealed }) {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <>
      <motion.header
        initial={{ opacity: 0, y: -12 }}
        animate={revealed ? { opacity: 1, y: 0 } : { opacity: 0, y: -12 }}
        transition={{ duration: 0.7, delay: 0.2 }}
        className="pointer-events-none fixed inset-x-0 top-0 z-40 flex items-center justify-between px-6 py-5 md:px-10 md:py-6"
      >
        <a
          href="#home"
          className="pointer-events-auto rounded-full bg-[#FCFBF8]/75 px-3.5 py-1.5 font-mono text-[10px] font-medium uppercase tracking-[0.26em] text-[#171513]/85 backdrop-blur-md transition-colors hover:text-[#F15A24]"
        >
          BM ©2026
        </a>

        <button
          type="button"
          onClick={() => setMenuOpen((v) => !v)}
          aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}
          aria-expanded={menuOpen}
          className="pointer-events-auto flex h-11 w-11 flex-col items-center justify-center gap-1.5 rounded-full border border-[#171513]/15 bg-[#FCFBF8]/80 backdrop-blur-md transition hover:border-[#F15A24]"
        >
          <span
            className={`h-[1.5px] w-4 bg-[#171513] transition-transform ${
              menuOpen ? 'translate-y-[3.5px] rotate-45' : ''
            }`}
          />
          <span
            className={`h-[1.5px] w-4 bg-[#171513] transition-transform ${
              menuOpen ? '-translate-y-[3.5px] -rotate-45' : ''
            }`}
          />
        </button>
      </motion.header>

      <AnimatePresence>
        {menuOpen && (
          <motion.nav
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-30 flex flex-col justify-between bg-[#F7F5EF]/95 px-8 pb-10 pt-24 backdrop-blur-xl md:px-16"
          >
            <div className="flex justify-between border-b border-[#171513]/10 pb-4 font-mono text-[11px] uppercase tracking-[0.22em] text-[#6E655B]">
              <span>EXPLORE THE WORLD</span>
              <span>PORTFOLIO / 2026</span>
            </div>

            <div className="my-auto flex flex-col gap-2 py-6">
              {NAV_LINKS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className="group flex items-baseline justify-between border-b border-[#171513]/10 py-3 transition-colors hover:border-[#F15A24]"
                >
                  <div className="flex items-baseline gap-5">
                    <span className="font-mono text-xs text-[#F15A24]">{item.num}</span>
                    <span className="font-display text-4xl tracking-tight text-[#171513] transition-transform group-hover:translate-x-2 md:text-6xl">
                      {item.label}
                    </span>
                  </div>
                  <span className="font-mono text-lg text-[#6E655B] transition-colors group-hover:text-[#F15A24]">
                    ↗
                  </span>
                </a>
              ))}
            </div>

            <div className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#6E655B]">
              TAMIL NADU, INDIA · AVAILABLE FOR GOOD IDEAS
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </>
  );
}

export function PortfolioSections() {
  const [activePanelId, setActivePanelId] = useState(null);
  const activePanel = activePanelId ? PANELS[activePanelId] : null;
  const year = new Date().getFullYear();

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') setActivePanelId(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <div className="relative z-10 bg-[#F7F5EF] text-[#171513]">
      {/* 01 / ABOUT */}
      <section id="about" className="mx-auto max-w-6xl px-6 py-24 md:px-10 md:py-32">
        <SectionHeader left="01 / THE HUMAN" right="A LITTLE ABOUT ME" />
        <div className="grid items-center gap-14 md:grid-cols-12">
          {/* Interactive 3D Flipping Hardcover Booklet */}
          <div className="md:col-span-5">
            <Booklet3D />
          </div>

          <div className="md:col-span-7">
            <p className="mb-4 flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.22em] text-[#6E655B]">
              <span className="h-[1px] w-7 bg-[#F15A24]" />
              THE PERSON BEHIND THE PIXELS
            </p>
            <h2 className="font-editorial text-4xl leading-[1.06] text-[#171513] sm:text-5xl md:text-6xl">
              Curious mind.
              <br />
              <em className="text-[#F15A24]">Creative</em> maker.
              <br />
              Developer at heart.
            </h2>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-[#3D3731]">
              I'm Bala Murali, a computer science student and frontend developer from Tamil Nadu. I
              enjoy turning ideas into responsive, intuitive and visually engaging web experiences —
              with a special interest in interaction, motion and the details that make a digital
              product memorable.
            </p>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#6E655B]">
              I work with modern frontend tools, keep experimenting with creative interfaces, and
              learn by building. My goal is simple: make useful things feel considered, clear and a
              little unexpected.
            </p>
            <div className="mt-8 flex items-baseline gap-4 border-t border-[#171513]/10 pt-5">
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#6E655B]">
                THAT'S THE SHORT VERSION.
              </span>
              <strong className="font-editorial text-3xl text-[#171513]">
                Bala<span className="text-[#F15A24]">.</span>
              </strong>
            </div>
          </div>
        </div>

        <div className="mt-20 grid grid-cols-3 gap-6 border-t border-[#171513]/10 pt-10">
          {[
            { val: '01', label: 'CURIOUS BY DEFAULT' },
            { val: '∞', label: 'IDEAS TO EXPLORE' },
            { val: '100%', label: 'BUILT WITH INTENTION' },
          ].map((stat) => (
            <div key={stat.label} className="text-center md:text-left">
              <strong className="font-display text-4xl text-[#171513] md:text-6xl">
                {stat.val}
              </strong>
              <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.18em] text-[#6E655B]">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 02 / HANGING NOTES */}
      <section id="notes" className="mx-auto max-w-6xl px-6 py-24 md:px-10 md:py-28">
        <SectionHeader left="02 / HANGING NOTES" right="GRAB A THREAD · PULL TO PLAY" />
        <div className="mb-10 max-w-xl">
          <h2 className="font-editorial text-4xl leading-[1.05] sm:text-5xl md:text-6xl">
            THE DETAILS <em className="text-[#F15A24]">THAT MOVE ME.</em>
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-[#6E655B]">
            A few pieces of my story, suspended in space. Pull a tag, let it swing, then open it to
            take a closer look.
          </p>
        </div>
        <ViewportCanvas minHeight={540}>
          <HangingBoards3D onOpenPanel={(id) => setActivePanelId(id)} />
        </ViewportCanvas>
      </section>

      {/* 03 / THE HOUSE OF IDEAS */}
      <section id="house" className="bg-[#EFEAE0]/70 px-6 py-24 md:px-10 md:py-32">
        <div className="mx-auto max-w-6xl">
          <SectionHeader left="03 / THE HOUSE OF IDEAS" right="CHOOSE A DOOR · ENTER A CHAPTER" />
          <div className="mb-14 max-w-xl">
            <h2 className="font-editorial text-4xl leading-[1.05] sm:text-5xl md:text-6xl">
              STEP INSIDE <em className="text-[#F15A24]">MY WORLD.</em>
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#6E655B]">
              A small architectural world. Each door opens a different part of my journey — explore
              the rooms to discover the details.
            </p>
          </div>
          <ViewportCanvas minHeight={520}>
            <HouseOfIdeas3D />
          </ViewportCanvas>
          <div className="mt-10 flex flex-wrap justify-between gap-4 border-t border-[#171513]/10 pt-5 font-mono text-[10px] uppercase tracking-[0.22em] text-[#6E655B]">
            <span>BRASS HARDWARE · SOLID OAK · WALK-IN GALLERY ROOMS</span>
            <span>CLICK A DOOR TO ENTER</span>
          </div>
        </div>
      </section>

      {/* 03.5 / INTERACTIVE 3D GLASS STATEMENT */}
      <ViewportCanvas minHeight={540}>
        <GlassChevronSection />
      </ViewportCanvas>

      {/* 04 / SKILLS (Swapped before Projects) */}
      <section id="skills" className="bg-[#EFEAE0]/60 px-6 py-24 md:px-10 md:py-32">
        <div className="mx-auto max-w-6xl">
          <SectionHeader left="04 / WHAT I BRING" right="TOOLS & CRAFT" />
          <div className="grid items-center gap-14 md:grid-cols-12">
            <div className="md:col-span-5">
              <div className="space-y-3">
                {['HTML5', 'CSS3', 'JAVASCRIPT', 'REACT.JS', 'THREE.JS & UI'].map((slab, idx) => (
                  <motion.div
                    key={slab}
                    initial={{ opacity: 0, x: -24 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: idx * 0.08, duration: 0.55 }}
                    className={`flex items-center justify-between rounded-2xl border px-6 py-4 font-display text-2xl tracking-wide shadow-sm ${
                      idx === 3
                        ? 'border-[#F15A24] bg-[#F15A24] text-white'
                        : 'border-[#171513]/10 bg-[#FCFBF8] text-[#171513]'
                    }`}
                    style={{ marginLeft: `${idx * 10}px` }}
                  >
                    <span>{slab}</span>
                    <span className="font-mono text-[10px] opacity-60">0{idx + 1}</span>
                  </motion.div>
                ))}
              </div>
            </div>

            <div className="md:col-span-7">
              <h2 className="font-editorial text-4xl leading-[1.05] sm:text-5xl md:text-6xl">
                THE TOOLKIT <em className="text-[#F15A24]">BEHIND THE WORK.</em>
              </h2>
              <div className="mt-10 space-y-6">
                {[
                  {
                    k: '01 / FRONTEND',
                    s: 'THE FOUNDATION',
                    v: 'HTML5 · CSS3 · JavaScript · React.js',
                  },
                  { k: '02 / PROGRAMMING', s: 'CORE LOGIC', v: 'Java · Python' },
                  {
                    k: '03 / CREATIVE UI',
                    s: 'THE DETAILS',
                    v: 'Responsive Design · GSAP & Motion · Interactive 3D · Canvas',
                  },
                ].map((g) => (
                  <div
                    key={g.k}
                    className="border-b border-[#171513]/10 pb-5"
                  >
                    <div className="flex justify-between font-mono text-[10px] uppercase tracking-[0.2em] text-[#6E655B]">
                      <span className="text-[#F15A24]">{g.k}</span>
                      <span>{g.s}</span>
                    </div>
                    <p className="mt-2 font-sans text-lg font-medium text-[#171513]">{g.v}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 05 / SELECTED WORK — 3D Rotating Projects Carousel */}
      <ViewportCanvas minHeight={620}>
        <ProjectsCarousel3D />
      </ViewportCanvas>

      {/* 06 / JOURNEY */}
      <section id="journey" className="mx-auto max-w-6xl px-6 py-24 md:px-10 md:py-32">
        <SectionHeader left="06 / THE PATH SO FAR" right="LEARNING BY BUILDING" />
        <div className="mb-14 max-w-xl">
          <h2 className="font-editorial text-4xl leading-[1.05] sm:text-5xl md:text-6xl">
            STILL BECOMING. <em className="text-[#F15A24]">ALWAYS BUILDING.</em>
          </h2>
        </div>

        <ViewportCanvas minHeight={600}>
          <JourneyZigzag3D />
        </ViewportCanvas>
      </section>

      {/* 07 / CONTACT & FOOTER */}
      <section
        id="contact"
        className="bg-[#171513] px-6 py-28 text-[#F7F5EF] md:px-10 md:py-36"
      >
        <div className="mx-auto max-w-6xl">
          <div className="mb-12 flex justify-between border-b border-white/10 pb-4 font-mono text-[11px] uppercase tracking-[0.22em] text-white/55">
            <span>07 / YOUR MOVE</span>
            <span className="text-[#FF7A3D]">OPEN TO GOOD IDEAS</span>
          </div>

          <h2 className="font-display text-6xl uppercase leading-[0.9] tracking-tight sm:text-7xl md:text-8xl">
            LET'S MAKE
            <br />
            <span className="font-editorial font-normal italic lowercase text-[#FF7A3D]">
              something
            </span>
            <br />
            MATTER<span className="text-[#F15A24]">.</span>
          </h2>

          <a
            href="mailto:bala200714@gmail.com"
            className="mt-10 inline-flex items-center gap-3 rounded-full bg-[#F15A24] px-8 py-4 font-mono text-xs uppercase tracking-[0.2em] text-white transition hover:bg-[#ff6d38]"
          >
            START A CONVERSATION <span>↗</span>
          </a>

          <div className="mt-20 grid gap-8 border-t border-white/10 pt-10 md:grid-cols-4">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-white/45">
                BASED IN
              </p>
              <strong className="mt-2 block font-sans text-sm uppercase tracking-wider">
                TAMIL NADU, INDIA
              </strong>
            </div>
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-white/45">
                EMAIL ME AT
              </p>
              <a
                href="mailto:bala200714@gmail.com"
                className="mt-2 block font-sans text-sm uppercase tracking-wider transition-colors hover:text-[#FF7A3D]"
              >
                BALA200714@GMAIL.COM ↗
              </a>
            </div>
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-white/45">
                PHONE
              </p>
              <a
                href="tel:+919843830486"
                className="mt-2 block font-sans text-sm uppercase tracking-wider transition-colors hover:text-[#FF7A3D]"
              >
                +91 98438 30486 ↗
              </a>
            </div>
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-white/45">
                ELSEWHERE
              </p>
              <div className="mt-2 flex flex-wrap gap-5 font-sans text-sm uppercase tracking-wider">
                <a
                  href="https://github.com/bala200714-oss"
                  target="_blank"
                  rel="noreferrer"
                  className="transition-colors hover:text-[#FF7A3D]"
                >
                  GITHUB ↗
                </a>
                <a
                  href="https://www.linkedin.com/in/bala-murali-s-a7b360407?utm_source=share_via&utm_content=profile&utm_medium=member_android"
                  target="_blank"
                  rel="noreferrer"
                  className="transition-colors hover:text-[#FF7A3D]"
                >
                  LINKEDIN ↗
                </a>
                <a
                  href="https://www.instagram.com/___dark__bloom__?dmpr=MWppOTh1cDgwN3Vkbw=="
                  target="_blank"
                  rel="noreferrer"
                  className="transition-colors hover:text-[#FF7A3D]"
                >
                  INSTAGRAM ↗
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 bg-[#12100E] px-6 py-6 font-mono text-[10px] uppercase tracking-[0.2em] text-white/50 md:px-10">
        <span>© {year} BALA MURALI</span>
        <span>DESIGNED WITH CURIOSITY. BUILT WITH CODE.</span>
        <a href="#home" className="text-[#FF7A3D] transition-opacity hover:opacity-80">
          BACK TO TOP ↑
        </a>
      </footer>

      {/* Glassmorphic Detail Modal */}
      <AnimatePresence>
        {activePanel && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActivePanelId(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-6 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.96 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-md rounded-3xl border border-[#171513]/10 bg-[#FCFBF8]/95 p-8 shadow-2xl backdrop-blur-xl"
            >
              <button
                type="button"
                onClick={() => setActivePanelId(null)}
                aria-label="Close"
                className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-full border border-[#171513]/10 text-xl text-[#171513] transition hover:border-[#F15A24] hover:text-[#F15A24]"
              >
                ×
              </button>
              <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#F15A24]">
                {activePanel.index}
              </span>
              <h3 className="mt-4 font-editorial text-4xl leading-[1.08] text-[#171513]">
                {activePanel.title}
                <br />
                <em className="text-[#F15A24]">{activePanel.em}</em>
              </h3>
              <p className="mt-5 text-sm leading-relaxed text-[#3D3731]">{activePanel.body}</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
