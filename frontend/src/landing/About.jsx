
import { Link } from "react-router-dom";
import Reveal from "./Reveal.jsx";
import Counter from "./Counter.jsx";
import { EXERCISES } from "../data/exercises";
import { FOODS } from "../data/foods";
import { PLANS } from "../data/plans";

const values = [
  {
    icon: "target",
    number: "01",
    title: "Results First",
    text: "Every workout, every goal and every feature is designed to turn your effort into measurable progress.",
  },
  {
    icon: "community",
    number: "02",
    title: "Stronger Together",
    text: "Build healthy habits with a supportive community that motivates you to keep moving forward.",
  },
  {
    icon: "science",
    number: "03",
    title: "Science Driven",
    text: "We combine smart technology with proven fitness principles to make every step count.",
  },
];


function ValueIcon({ type }) {
  if (type === "target") {
    return (
      <svg viewBox="0 0 100 100" fill="none">
        <circle cx="50" cy="50" r="34" stroke="url(#targetGrad)" strokeWidth="7"/>
        <circle cx="50" cy="50" r="21" stroke="url(#targetGrad)" strokeWidth="6"/>
        <circle cx="50" cy="50" r="8" fill="#c5ff4a"/>
        <path d="M51 49L78 21M65 21H78V34" stroke="#c5ff4a" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round"/>
        <defs>
          <linearGradient id="targetGrad" x1="15" y1="15" x2="85" y2="85">
            <stop stopColor="#e6ff9c"/><stop offset="1" stopColor="#7cbd23"/>
          </linearGradient>
        </defs>
      </svg>
    );
  }

  if (type === "community") {
    return (
      <svg viewBox="0 0 100 100" fill="none">
        <circle cx="50" cy="30" r="13" fill="#c5ff4a"/>
        <circle cx="23" cy="43" r="10" fill="#a5e94b"/>
        <circle cx="77" cy="43" r="10" fill="#a5e94b"/>
        <path d="M27 79C27 62 36 51 50 51S73 62 73 79" stroke="#c5ff4a" strokeWidth="10" strokeLinecap="round"/>
        <path d="M7 77C7 64 13 57 24 57M93 77C93 64 87 57 76 57" stroke="#9cdb40" strokeWidth="8" strokeLinecap="round"/>
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 100 100" fill="none">
      <path d="M50 12L81 24V47C81 67 68 82 50 91C32 82 19 67 19 47V24L50 12Z" fill="url(#scienceGrad)" stroke="#c5ff4a" strokeWidth="3"/>
      <path d="M37 51L46 60L65 40" stroke="#202b13" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round"/>
      <defs>
        <linearGradient id="scienceGrad" x1="20" y1="15" x2="80" y2="90">
          <stop stopColor="#dfff94"/><stop offset="1" stopColor="#77b92b"/>
        </linearGradient>
      </defs>
    </svg>
  );
}

export default function About() {
  return (
    <main className="about-page">

      <section className="about-hero">
        <div className="about-glow glow-one"/>
        <div className="about-glow glow-two"/>
        <div className="about-grid-bg"/>

        <div className="container about-hero-content">
          <Reveal>
            <span className="about-label">
              <span className="label-dot"/> THE STORY BEHIND FITTRACK
            </span>
          </Reveal>

          <Reveal delay={120}>
            <h1 className="about-title">
              WE DON'T JUST
              <span> BUILD BODIES.</span>
              WE BUILD
              <span className="about-outline"> STRONGER LIVES.</span>
            </h1>
          </Reveal>

          <Reveal delay={220}>
            <p className="about-description">
              Fitness is more than a routine. It's a mindset, a lifestyle
              and a journey. FitTrack brings everything together to help
              you become the strongest version of yourself.
            </p>
          </Reveal>

          <Reveal delay={320}>
            <div className="about-hero-actions">
              <Link to="/register" className="about-primary-btn">
                START YOUR JOURNEY <span>↗</span>
              </Link>
              <a href="#our-story" className="about-text-link">
                DISCOVER OUR STORY ↓
              </a>
            </div>
          </Reveal>

          <div className="about-hero-art">
            <div className="about-orbit orbit-a"/>
            <div className="about-orbit orbit-b"/>
            <div className="about-core">
              <div className="about-core-inner">
                <span>FT</span>
                <small>FITTRACK</small>
              </div>
            </div>
            <div className="about-floating-card card-top">
              <span>✦</span>
              <div><b>YOUR GOALS</b><small>OUR MISSION</small></div>
            </div>
            <div className="about-floating-card card-bottom">
              <span>↗</span>
              <div><b>LEVEL UP</b><small>EVERY SINGLE DAY</small></div>
            </div>
          </div>
        </div>
      </section>

      <section className="about-story section" id="our-story">
        <div className="container about-story-grid">
          <Reveal className="story-visual">
            <div className="story-image-frame">
              <div className="story-big-text">PUSH<br/>YOUR<br/>LIMITS.</div>
              <div className="story-image-orb"/>
              <div className="story-stamp">MADE<br/><b>MERN</b></div>
              <span className="story-caption">NO EXCUSES. JUST PROGRESS.</span>
            </div>
          </Reveal>

          <div className="story-content">
            <Reveal>
              <span className="about-label"><span className="label-dot"/> OUR STORY</span>
              <h2>MADE FOR PEOPLE WHO <span>REFUSE TO QUIT.</span></h2>
            </Reveal>

            <Reveal delay={120}>
              <p>
                FitTrack started with one simple idea: fitness should be
                easier to understand, easier to track and more exciting
                to experience.
              </p>
              <p>
                We brought together fitness knowledge, smart technology
                and a passion for healthy living to create one platform
                where your goals become your daily focus.
              </p>
            </Reveal>

            <Reveal delay={220}>
              <div className="story-highlight">
                <span>“</span>
                <div>
                  <h3>YOUR JOURNEY. YOUR PACE. YOUR POWER.</h3>
                  <small>THE FITTRACK PHILOSOPHY</small>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="about-stats">
        <div className="container">
          <Reveal>
            <div className="stats-heading">
              <span className="about-label"><span className="label-dot"/> WHAT YOU GET</span>
              <h2>SMALL STEPS. <span>REAL TOOLS.</span></h2>
            </div>
          </Reveal>

          <div className="about-stats-grid">
            <Reveal><div className="about-stat"><h3><Counter end={EXERCISES.length}/></h3><p>EXERCISES EXPLAINED</p></div></Reveal>
            <Reveal delay={100}><div className="about-stat"><h3><Counter end={FOODS.length}/></h3><p>FOODS WITH CALORIES</p></div></Reveal>
            <Reveal delay={200}><div className="about-stat"><h3><Counter end={PLANS.length}/></h3><p>READY WORKOUT PLANS</p></div></Reveal>
            <Reveal delay={300}><div className="about-stat"><h3>FREE</h3><p>TO GET STARTED</p></div></Reveal>
          </div>
        </div>
      </section>

      <section className="section about-values">
        <div className="container">
          <Reveal className="about-section-heading">
            <span className="about-label"><span className="label-dot"/> WHAT DRIVES US</span>
            <h2>MORE THAN FITNESS.<br/><span>IT'S WHAT WE BELIEVE.</span></h2>
            <p>Three principles. One mission. Helping you move forward.</p>
          </Reveal>

          <div className="about-values-grid">
            {values.map((value, index) => (
              <Reveal key={value.title} delay={index * 120}>
                <article className="about-value-card">
                  <div className="value-card-top">
                    <span>{value.number}</span>
                    <div className="value-icon"><ValueIcon type={value.icon}/></div>
                  </div>
                  <h3>{value.title}</h3>
                  <p>{value.text}</p>
                  <div className="value-card-line"/>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      

      <section className="about-cta">
        <div className="container">
          <Reveal>
            <div className="about-cta-box">
              <div className="cta-decoration">FT</div>
              <span className="about-label"><span className="label-dot"/> YOUR NEXT CHAPTER STARTS HERE</span>
              <h2>READY TO BECOME<br/><span>UNSTOPPABLE?</span></h2>
              <p>Your future self is waiting. Let's make it happen.</p>
              <Link to="/register" className="about-primary-btn">
                JOIN FITTRACK <span>↗</span>
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

    </main>
  );
}
