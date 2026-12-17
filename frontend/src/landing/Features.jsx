
import { Link } from "react-router-dom";
import Reveal from "./Reveal.jsx";

const items = [
  {
    icon: "workout",
    number: "01",
    tag: "TRAIN SMARTER",
    title: "Workout Tracking",
    text: "Log exercises with sets, reps and weights, mark sessions done and keep your streak alive. Start from a ready plan or build your own.",
  },
  {
    icon: "nutrition",
    number: "02",
    tag: "FUEL YOUR BODY",
    title: "Nutrition & Macros",
    text: "Pick from 87 foods, including desi favourites like roti, daal and biryani. Calories, protein, carbs and fat fill in for you.",
  },
  {
    icon: "analytics",
    number: "03",
    tag: "SEE YOUR GROWTH",
    title: "Progress & Analytics",
    text: "Record weight and body measurements, then see clear charts of your workouts, calories and consistency over time.",
  },
  {
    icon: "video",
    number: "04",
    tag: "NEW TO FITNESS?",
    title: "Starter Guide",
    text: "Work out how many calories you need, learn 50 exercises step by step and read every fitness word in plain language.",
  },
  {
    icon: "coach",
    number: "05",
    tag: "NEVER TRAIN ALONE",
    title: "Community",
    text: "Share posts, reply, follow other members and ask the support team when you are stuck.",
  },
  {
    icon: "reminder",
    number: "06",
    tag: "STAY CONSISTENT",
    title: "Smart Reminders",
    text: "Get reminders for workouts, meals and goals, with alerts in your browser and inside the app.",
  },
  {
    icon: "trophy",
    number: "07",
    tag: "MAKE IT A CHALLENGE",
    title: "Goals & Milestones",
    text: "Set a target, follow the progress bar and celebrate when you reach it.",
  },
  {
    icon: "watch",
    number: "08",
    tag: "YOUR DATA, YOUR RULES",
    title: "Reports & Privacy",
    text: "Export your data as PDF or CSV any time. Your email is encrypted and you can delete your account whenever you like.",
  },
];

function FeatureIcon({ type }) {
  const common = {
    fill: "none",
    stroke: "url(#featureGradient)",
    strokeWidth: 3,
    strokeLinecap: "round",
    strokeLinejoin: "round",
  };

  const paths = {
    workout: (
      <>
        <path d="M25 38V62M35 30V70M65 30V70M75 38V62M35 50H65" />
        <path d="M18 42V58M82 42V58" stroke="#e8ffb4" />
      </>
    ),
    nutrition: (
      <>
        <path d="M50 34C35 18 17 34 23 54C29 76 45 84 50 78C55 84 71 76 77 54C83 34 65 18 50 34Z" />
        <path d="M50 32C49 21 59 15 70 17M50 39V67" />
      </>
    ),
    analytics: (
      <>
        <path d="M20 76V25M20 76H82" />
        <path d="M31 63L44 49L55 57L75 31" />
        <path d="M64 31H75V42" />
      </>
    ),
    video: (
      <>
        <rect x="17" y="25" width="66" height="50" rx="9" />
        <path d="M43 38L64 50L43 62V38Z" fill="#c5ff4a" stroke="none" />
      </>
    ),
    coach: (
      <>
        <circle cx="50" cy="33" r="15" />
        <path d="M22 79C22 62 33 53 50 53S78 62 78 79" />
        <path d="M67 24L74 31L85 18" stroke="#e8ffb4" />
      </>
    ),
    reminder: (
      <>
        <path d="M27 65H73L67 56V41C67 29 60 22 50 22S33 29 33 41V56L27 65Z" />
        <path d="M43 74C45 82 55 82 57 74" />
        <path d="M50 12V17" />
      </>
    ),
    trophy: (
      <>
        <path d="M34 20H66V40C66 53 59 62 50 62S34 53 34 40V20Z" />
        <path d="M34 29H20V37C20 48 28 53 38 53M66 29H80V37C80 48 72 53 62 53" />
        <path d="M50 62V76M37 82H63M42 76H58" />
        <path d="M50 28L54 36L63 37L56 43L58 52L50 47L42 52L44 43L37 37L46 36L50 28Z" fill="#c5ff4a" stroke="none" />
      </>
    ),
    watch: (
      <>
        <path d="M38 12H62L66 28H34L38 12ZM38 88H62L66 72H34L38 88Z" />
        <rect x="29" y="27" width="42" height="46" rx="10" />
        <path d="M42 51L48 57L59 43" />
      </>
    ),
  };

  return (
    <svg viewBox="0 0 100 100" {...common}>
      <defs>
        <linearGradient id="featureGradient" x1="15" y1="15" x2="85" y2="85">
          <stop stopColor="#edffad" />
          <stop offset="1" stopColor="#8bc832" />
        </linearGradient>
      </defs>
      {paths[type]}
    </svg>
  );
}

export default function Features() {
  return (
    <main className="features-page">

      {/* HERO */}
      <section className="features-hero">
        <div className="features-grid-bg" />
        <div className="features-glow glow-left" />
        <div className="features-glow glow-right" />

        <div className="container features-hero-inner">
          <Reveal>
            <span className="features-label">
              <span className="features-dot" />
              THE FITTRACK EXPERIENCE
            </span>
          </Reveal>

          <Reveal delay={100}>
            <h1 className="features-main-title">
              EVERYTHING YOU NEED.
              <span> NOTHING HOLDING YOU BACK.</span>
            </h1>
          </Reveal>

          <Reveal delay={200}>
            <p className="features-hero-text">
              From your first workout to your biggest milestone,
              discover smart tools designed to make your fitness
              journey more focused, powerful and rewarding.
            </p>
          </Reveal>

          <Reveal delay={300}>
            <div className="features-hero-buttons">
              <Link to="/register" className="features-main-btn">
                EXPLORE FITTRACK <span>↗</span>
              </Link>
              <a href="#all-features" className="features-scroll-link">
                EXPLORE FEATURES ↓
              </a>
            </div>
          </Reveal>

          <div className="features-hero-decoration">
            <div className="feature-ring ring-one" />
            <div className="feature-ring ring-two" />
            <div className="feature-ring ring-three" />
            <div className="feature-center">
              <span>FT</span>
              <small>PERFORMANCE</small>
            </div>
            <div className="feature-orbit-dot dot-one" />
            <div className="feature-orbit-dot dot-two" />
          </div>
        </div>
      </section>

      {/* FEATURE INTRO */}
      <section className="features-intro" id="all-features">
        <div className="container">
          <Reveal>
            <div className="features-intro-head">
              <div>
                <span className="features-label">
                  <span className="features-dot" />
                  BUILT AROUND YOU
                </span>
                <h2>YOUR FITNESS TOOLKIT.<br /><span>ALL IN ONE PLACE.</span></h2>
              </div>
              <p>
                Powerful tools that work together to help you
                plan better, train smarter and stay consistent.
              </p>
            </div>
          </Reveal>

          <div className="features-card-grid">
            {items.map((feature, index) => (
              <Reveal key={feature.title} delay={(index % 4) * 90}>
                <article className="features-card">
                  <div className="features-card-top">
                    <span className="features-number">{feature.number}</span>
                    <span className="features-arrow">↗</span>
                  </div>

                  <div className="features-icon-stage">
                    <div className="features-icon-glow" />
                    <div className="features-icon-box">
                      <FeatureIcon type={feature.icon} />
                    </div>
                  </div>

                  <span className="features-card-tag">{feature.tag}</span>
                  <h3>{feature.title}</h3>
                  <p>{feature.text}</p>

                  <div className="features-card-bottom">
                    <span>FITTRACK FEATURE</span>
                    <div className="features-card-line" />
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* BANNER */}
      <section className="features-banner">
        <div className="container">
          <Reveal>
            <div className="features-banner-inner">
              <div className="banner-decoration">GO</div>
              <span className="features-label">
                <span className="features-dot" />
                YOUR JOURNEY STARTS NOW
              </span>
              <h2>DON'T JUST SET GOALS.<br /><span>SMASH THEM.</span></h2>
              <p>
                Take control of your routine and turn your fitness
                goals into real progress.
              </p>
              <Link to="/register" className="features-main-btn">
                CREATE FREE ACCOUNT <span>↗</span>
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

    </main>
  );
}
