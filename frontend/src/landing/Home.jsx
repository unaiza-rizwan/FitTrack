import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";

function FeatureIcon({ type }) {
  const icons = {
    workout: (
      <>
        <path d="M7 10v12M3 13v6M11 8v16M21 8v16M25 13v6M29 10v12" />
        <path d="M11 16h10" />
      </>
    ),
    nutrition: (
      <>
        <path d="M18 8c-2-3-1-5 2-7M18 8c-6-4-13 1-12 9 1 7 6 11 11 8 5 3 10-1 11-8 1-8-5-13-10-9Z" />
        <path d="M17 10c-2 5-2 9 0 13" />
      </>
    ),
    analytics: (
      <>
        <path d="M5 25V15h6v10M14 25V8h6v17M23 25V3h6v22" />
        <path d="M3 28h28" />
      </>
    ),
  };

  return (
    <div className={`fp3-real-icon fp3-icon-${type}`}>
      <svg viewBox="0 0 34 34" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id={`gradient-${type}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#efffc0" />
            <stop offset="48%" stopColor="#c5ff4a" />
            <stop offset="100%" stopColor="#658d26" />
          </linearGradient>
        </defs>
        <g
          stroke={`url(#gradient-${type})`}
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {icons[type]}
        </g>
      </svg>
      <span className="fp3-icon-shine" />
    </div>
  );
}

const features = [
  {
    number: "01",
    icon: "workout",
    title: "Workout Tracking",
    text: "Plan your sessions, record every rep and build a routine that keeps getting stronger.",
    tag: "TRAIN SMARTER",
  },
  {
    number: "02",
    icon: "nutrition",
    title: "Nutrition Insights",
    text: "Keep an eye on your daily calories, meals and macros without losing focus.",
    tag: "FUEL BETTER",
  },
  {
    number: "03",
    icon: "analytics",
    title: "Progress Analytics",
    text: "See your consistency, track your milestones and understand how far you have come.",
    tag: "SEE THE CHANGE",
  },
];

function revealOnScroll(node) {
  if (!("IntersectionObserver" in window)) {
    node.querySelectorAll(".fp3-reveal").forEach((item) => {
      item.classList.add("fp3-visible");
    });
    return undefined;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("fp3-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  node.querySelectorAll(".fp3-reveal").forEach((item) => {
    observer.observe(item);
  });

  return () => observer.disconnect();
}

const week = [
  { day: "MON", value: 38 },
  { day: "TUE", value: 52 },
  { day: "WED", value: 47 },
  { day: "THU", value: 66 },
  { day: "FRI", value: 61 },
  { day: "SAT", value: 78 },
  { day: "SUN", value: 90 },
];

const rings = [
  { label: "Workouts", value: 82 },
  { label: "Nutrition", value: 68 },
  { label: "Goals", value: 74 },
];

// Mouse ke hisaab se card ko 3D tilt deta hai
const tiltHandlers = {
  onPointerMove: (event) => {
    if (event.pointerType !== "mouse") return;
    const card = event.currentTarget;
    const bounds = card.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width;
    const y = (event.clientY - bounds.top) / bounds.height;

    card.style.setProperty("--rx", `${(0.5 - y) * 10}deg`);
    card.style.setProperty("--ry", `${(x - 0.5) * 12}deg`);
    card.style.setProperty("--gx", `${x * 100}%`);
    card.style.setProperty("--gy", `${y * 100}%`);
  },
  onPointerLeave: (event) => {
    event.currentTarget.style.setProperty("--rx", "0deg");
    event.currentTarget.style.setProperty("--ry", "0deg");
  },
};

// x = har din ke column ka center, y = 100 - value
const linePath = week.reduce((path, { value }, i) => {
  const x = 50 + i * 100;
  const y = 100 - value;
  if (i === 0) return `M${x} ${y}`;
  const mid = x - 50;
  return `${path} C${mid} ${100 - week[i - 1].value} ${mid} ${y} ${x} ${y}`;
}, "");

function Dashboard() {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);
  const [view, setView] = useState("bars");
  const [active, setActive] = useState(6);
  const [count, setCount] = useState(0);
  const average = Math.round(week.reduce((sum, d) => sum + d.value, 0) / week.length);

  // Chart tabhi animate ho jab screen par aaye
  useEffect(() => {
    if (!("IntersectionObserver" in window)) {
      setInView(true);
      return undefined;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.3 }
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  // Number count-up animation
  useEffect(() => {
    if (!inView) return undefined;
    let frame;
    let start;
    const step = (time) => {
      start = start ?? time;
      const progress = Math.min((time - start) / 1400, 1);
      setCount(Math.round(average * (1 - Math.pow(1 - progress, 3))));
      if (progress < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [inView, average]);

  return (
    <div className="fp3-reveal fp3-dash-wrap">
      <div
        ref={ref}
        className={`fp3-dashboard-art fp3-tilt ${inView ? "fp3-chart-on" : ""}`}
        {...tiltHandlers}
      >
        <div className="fp3-dash-head">
          <div>
            <small>FITTRACK / OVERVIEW</small>
            <strong>Your activity</strong>
          </div>
          <span className="fp3-dash-status">● DEMO DATA</span>
        </div>

        <div className="fp3-dash-metric">
          <div>
            <small>WEEKLY AVERAGE</small>
            <strong>{count}<small>%</small></strong>
          </div>
          <div className="fp3-toggle" role="group" aria-label="Chart type">
            {[["bars", "3D Bars"], ["line", "Line"]].map(([key, label]) => (
              <button
                key={key}
                type="button"
                className={view === key ? "is-active" : ""}
                aria-pressed={view === key}
                onClick={() => setView(key)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <p className="fp3-readout" aria-live="polite">
          {week[active].day} <strong>{week[active].value}%</strong>
        </p>

        <div className="fp3-chart-area">
          <div className="fp3-chart-y-labels">
            <span>100%</span><span>75%</span><span>50%</span><span>25%</span><span>0%</span>
          </div>

          <div className="fp3-plot">
            {[0, 25, 50, 75, 100].map((g) => (
              <span className="fp3-gridline" key={g} style={{ bottom: `${g}%` }} />
            ))}

            {view === "bars" ? (
              <div className="fp3-bars">
                {week.map((item, i) => (
                  <button
                    type="button"
                    key={item.day}
                    className={`fp3-col ${active === i ? "is-active" : ""}`}
                    aria-label={`${item.day}: ${item.value}%`}
                    onMouseEnter={() => setActive(i)}
                    onFocus={() => setActive(i)}
                    onClick={() => setActive(i)}
                  >
                    <span
                      className="fp3-bar3d"
                      style={{ "--h": `${item.value}%`, "--d": `${i * 90}ms` }}
                    >
                      <i className="face-top" />
                      <i className="face-side" />
                    </span>
                  </button>
                ))}
              </div>
            ) : (
              <div className="fp3-line-wrap">
                <svg
                  className="fp3-line-chart"
                  viewBox="0 0 700 100"
                  preserveAspectRatio="none"
                  role="img"
                  aria-label="Illustrative weekly fitness activity graph"
                >
                  <defs>
                    <linearGradient id="fp3-chart-fill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#c5ff4a" stopOpacity=".35" />
                      <stop offset="100%" stopColor="#c5ff4a" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  <path d={`${linePath} L650 100 L50 100 Z`} fill="url(#fp3-chart-fill)" />
                  <path className="fp3-chart-line" d={linePath} fill="none" vectorEffect="non-scaling-stroke" />
                </svg>
                {week.map((item, i) => (
                  <button
                    type="button"
                    key={item.day}
                    className={`fp3-point ${active === i ? "is-active" : ""}`}
                    style={{ left: `${((i + 0.5) / 7) * 100}%`, bottom: `${item.value}%` }}
                    aria-label={`${item.day}: ${item.value}%`}
                    onMouseEnter={() => setActive(i)}
                    onFocus={() => setActive(i)}
                    onClick={() => setActive(i)}
                  />
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="fp3-chart-days">
          {week.map((item) => <span key={item.day}>{item.day}</span>)}
        </div>

        <div className="fp3-rings">
          {rings.map((ring, i) => (
            <div className="fp3-ring-card" key={ring.label}>
              <svg viewBox="0 0 64 64" aria-hidden="true">
                <circle className="track" cx="32" cy="32" r="26" />
                <circle
                  className="value"
                  cx="32"
                  cy="32"
                  r="26"
                  pathLength="100"
                  style={{ "--v": ring.value, "--d": `${i * 180}ms` }}
                />
              </svg>
              <strong>{ring.value}%</strong>
              <small>{ring.label}</small>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  const pageRef = useRef(null);

  // First visit intro video
  const [showIntro, setShowIntro] = useState(() => {
    try {
      return localStorage.getItem("fittrack_intro_completed") !== "true";
    } catch {
      return true;
    }
  });

  // Save completion after video ends
  const finishIntro = () => {
    try {
      localStorage.setItem("fittrack_intro_completed", "true");
    } catch {
      // Continue normally if storage is unavailable
    }

    setShowIntro(false);
  };

  useEffect(() => {
    if (!pageRef.current) return undefined;
    return revealOnScroll(pageRef.current);
  }, []);

  const moveHero = (event) => {
    if (window.innerWidth <= 900) return;

    const bounds = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width;
    const y = (event.clientY - bounds.top) / bounds.height;

    event.currentTarget.style.setProperty("--mouse-x", `${x * 100}%`);
    event.currentTarget.style.setProperty("--mouse-y", `${y * 100}%`);
    event.currentTarget.style.setProperty("--tilt-x", `${(0.5 - y) * 7}deg`);
    event.currentTarget.style.setProperty("--tilt-y", `${(x - 0.5) * 9}deg`);
  };

  const resetHero = (event) => {
    event.currentTarget.style.setProperty("--tilt-x", "0deg");
    event.currentTarget.style.setProperty("--tilt-y", "0deg");
  };

  return (
    <main className="fp3-page" ref={pageRef}>
      {/* HERO */}
      <section
        className={`fp3-hero ${showIntro ? "fp3-intro-active" : ""}`}
        onMouseMove={moveHero}
        onMouseLeave={resetHero}
      >
        {/* FIRST VISIT INTRO VIDEO */}
        {showIntro && (
          <div className="fp3-intro-screen">
            <video
              className="fp3-intro-video"
              autoPlay
              muted
              playsInline
              preload="auto"
              onEnded={finishIntro}
              onError={finishIntro}
            >
              <source
                src="/videos/FIT_TRACK_intro_video_fdd4f247.mp4"
                type="video/mp4"
              />
            </video>

            <div className="fp3-intro-overlay" />
          </div>
        )}

        <div className="fp3-video-overlay" />
        <div className="fp3-hero-grid" />
        <div className="fp3-glow fp3-glow-one" />
        <div className="fp3-glow fp3-glow-two" />

        <div className="fp3-hero-inner">
          {/* LEFT CONTENT */}
          <div className="fp3-hero-copy fp3-hero-copy-panel">
            <div className="fp3-eyebrow">
              <span className="fp3-live-dot" />
              YOUR FITNESS. YOUR PACE.
            </div>

            <h1 className="fp3-animated-title">
              <span className="fp3-title-line title-line-one">MAKE</span>
              <span className="fp3-title-line title-line-two">YOURSELF</span>
              <span className="fp3-title-line title-line-three">
                <span className="fp3-shimmer-text">UNSTOPPABLE.</span>
              </span>
            </h1>

            <div className="fp3-rotating-tagline">
              <span>BUILT TO BE</span>
              <div className="fp3-rotate-window">
                <div className="fp3-rotate-words">
                  <b>STRONGER.</b>
                  <b>FASTER.</b>
                  <b>BETTER.</b>
                  <b>STRONGER.</b>
                </div>
              </div>
            </div>

            <p className="fp3-hero-description">
              Your goals deserve more than motivation. Build better habits,
              track every move and become stronger with every single day.
            </p>

            <div className="fp3-hero-actions">
              <Link to="/register" className="fp3-button fp3-button-primary">
                Start your journey <span>↗</span>
              </Link>
              <Link to="/programs" className="fp3-button fp3-button-ghost">
                Explore workouts <span>→</span>
              </Link>
            </div>

            <div className="fp3-proof">
              <div className="fp3-proof-avatars">
                <span>F</span>
                <span>I</span>
                <span>T</span>
              </div>
              <div>
                <strong>Small steps. Big changes.</strong>
                <small>Your progress starts here.</small>
              </div>
            </div>
          </div>

          {/* RIGHT SIDE 3D DUMBBELL */}
          <div className="fp3-visual">
            <div className="fp3-visual-label label-top">
              <span className="fp3-label-dot" />
              PERFORMANCE MODE
            </div>

            <div className="fp3-orbit orbit-one" />
            <div className="fp3-orbit orbit-two" />

            <div className="fp3-hero-object">
              <div className="fp3-object-shadow" />
              <div className="fp3-weight weight-left">
                <i /><i /><i />
              </div>
              <div className="fp3-bar" />
              <div className="fp3-grip" />
              <div className="fp3-weight weight-right">
                <i /><i /><i />
              </div>
              <div className="fp3-object-core">
                FIT
                <br />
                TRACK
              </div>
            </div>

            <div className="fp3-float-card fp3-card-top">
              <span className="fp3-mini-icon">↗</span>
              <div>
                <small>YOUR NEXT LEVEL</small>
                <strong>STARTS NOW</strong>
              </div>
            </div>

            <div className="fp3-float-card fp3-card-bottom">
              <div className="fp3-ring">
                <span>82<small>%</small></span>
              </div>
              <div>
                <small>DAILY ACTIVITY</small>
                <strong>Keep moving</strong>
              </div>
            </div>

            <div className="fp3-visual-label label-bottom">
              <span>01</span> / DISCIPLINE OVER EXCUSES
            </div>
          </div>
        </div>

        <div className="fp3-scroll-cue">
          <span />
          SCROLL TO EXPLORE
        </div>
      </section>

      {/* MARQUEE */}
      <div className="fp3-marquee" aria-label="Fitness motivation">
        <div className="fp3-marquee-track">
          {Array.from({ length: 2 }).map((_, index) => (
            <div className="fp3-marquee-line" key={index}>
              <span>MOVE WITH PURPOSE</span><b>✳</b>
              <span>BUILD YOUR STRENGTH</span><b>✳</b>
              <span>OWN YOUR PROGRESS</span><b>✳</b>
              <span>NEVER SETTLE</span><b>✳</b>
            </div>
          ))}
        </div>
      </div>

      {/* FEATURES */}
      <section className="fp3-section fp3-features">
        <div className="fp3-section-heading fp3-reveal">
          <div>
            <span className="fp3-kicker">01 — THE EXPERIENCE</span>
            <h2>
              Everything you need.
              <br />
              <em>Nothing holding you back.</em>
            </h2>
          </div>
          <p>
            One space to manage your workouts, nutrition and progress. Make
            every effort count.
          </p>
        </div>

        <div className="fp3-feature-grid">
          {features.map((feature, index) => (
            <article
              className={`fp3-feature-card fp3-tilt fp3-reveal delay-${index}`}
              key={feature.number}
              {...tiltHandlers}
            >
              <div className="fp3-feature-top">
                <span>{feature.number} / 03</span>
                <FeatureIcon type={feature.icon} />
              </div>
              <div className="fp3-feature-content">
                <small>{feature.tag}</small>
                <h3>{feature.title}</h3>
                <p>{feature.text}</p>
              </div>
              <div className="fp3-feature-arrow">↗</div>
            </article>
          ))}
        </div>
      </section>

      {/* WORKOUT TYPES */}
      <section className="fp3-section fp3-workouts">
        <div className="fp3-workout-heading fp3-reveal">
          <span className="fp3-kicker">02 — FIND YOUR TRAINING</span>
          <h2>
            TRAIN WITH
            <br />
            <em>INTENTION.</em>
          </h2>
          <p>
            Choose your training style. Build strength, improve endurance and
            move better every day.
          </p>
        </div>

        <div className="fp3-workout-grid">
          <Link to="/programs" className="fp3-workout-card workout-strength fp3-tilt fp3-reveal" {...tiltHandlers}>
            <span className="fp3-workout-number">01 / STRENGTH</span>
            <div className="fp3-workout-info">
              <h3>Strength Training</h3>
              <p>Build muscle. Build confidence.</p>
            </div>
            <span className="fp3-workout-link">EXPLORE PROGRAM <b>↗</b></span>
          </Link>

          <Link to="/programs" className="fp3-workout-card workout-cardio fp3-tilt fp3-reveal delay-1" {...tiltHandlers}>
            <span className="fp3-workout-number">02 / ENDURANCE</span>
            <div className="fp3-workout-info">
              <h3>Cardio Training</h3>
              <p>Push your limits. Find your pace.</p>
            </div>
            <span className="fp3-workout-link">EXPLORE PROGRAM <b>↗</b></span>
          </Link>

          <Link to="/programs" className="fp3-workout-card workout-flexibility fp3-tilt fp3-reveal delay-2" {...tiltHandlers}>
            <span className="fp3-workout-number">03 / MOBILITY</span>
            <div className="fp3-workout-info">
              <h3>Mobility &amp; Flow</h3>
              <p>Move freely. Recover stronger.</p>
            </div>
            <span className="fp3-workout-link">EXPLORE PROGRAM <b>↗</b></span>
          </Link>
        </div>
      </section>

      {/* PROGRESS & ANALYTICS */}
      <section className="fp3-progress-section">
        <div className="fp3-progress-glow" />

        <div className="fp3-progress-copy fp3-reveal">
          <span className="fp3-kicker">03 — PROGRESS, NOT PERFECTION</span>
          <h2>
            Don't just
            <br />
            work out.
            <br />
            <em>Level up.</em>
          </h2>
          <p>
            Your journey is made of little wins. Record your progress,
            understand your habits and celebrate every milestone.
          </p>
          <Link to="/register" className="fp3-button fp3-button-primary">
            Track your progress <span>↗</span>
          </Link>
        </div>

        <Dashboard />
      </section>

      {/* HOW IT WORKS */}
      <section className="fp3-section fp3-steps-section">
        <div className="fp3-section-heading fp3-reveal">
          <div>
            <span className="fp3-kicker">04 — YOUR JOURNEY</span>
            <h2>
              Three steps.
              <br />
              <em>A whole new you.</em>
            </h2>
          </div>
          <p>
            Start simple. Stay consistent. Let your effort create the results.
          </p>
        </div>

        <div className="fp3-steps">
          <div className="fp3-step fp3-tilt fp3-reveal" {...tiltHandlers}>
            <span>01</span>
            <div className="fp3-step-line" />
            <h3>Create your space</h3>
            <p>Set up your account and define what you want to achieve.</p>
          </div>

          <div className="fp3-step fp3-tilt fp3-reveal delay-1" {...tiltHandlers}>
            <span>02</span>
            <div className="fp3-step-line" />
            <h3>Make every move count</h3>
            <p>Log workouts, nutrition and the habits that move you forward.</p>
          </div>

          <div className="fp3-step fp3-tilt fp3-reveal delay-2" {...tiltHandlers}>
            <span>03</span>
            <div className="fp3-step-line" />
            <h3>Watch yourself grow</h3>
            <p>Review your progress and keep raising your own standard.</p>
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="fp3-cta-section">
        <div className="fp3-cta-orb" />
        <div className="fp3-cta-content fp3-reveal">
          <span className="fp3-kicker">YOUR TIME IS NOW</span>
          <h2>
            THE ONLY
            <br />
            LIMIT IS <em>YOU.</em>
          </h2>
          <p>Stop waiting for the perfect day. Start building a stronger one.</p>
          <Link to="/register" className="fp3-button fp3-button-dark">
            Create your free account <span>↗</span>
          </Link>
        </div>
        <div className="fp3-cta-stamp">
          FIT
          <br />
          TRACK
          <br />
          <span>®</span>
        </div>
      </section>
    </main>
  );
}