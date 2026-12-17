import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Reveal from "./Reveal.jsx";
import { PLANS } from "../data/plans";

const ICON = { "Start moving": "👟", "Lose weight": "🔥", "Build muscle": "💪", "Build stamina": "🏃", "Stay flexible": "🧘" };
const tabs = ["All", ...new Set(PLANS.map((p) => p.goal))];

export default function Programs() {
  const [tab, setTab] = useState("All");
  const { user } = useAuth();
  const list = tab === "All" ? PLANS : PLANS.filter((p) => p.goal === tab);
  const cta = user ? "/guide" : "/register";

  return (
    <>
      <section className="page-hero">
        <div className="blob blob-2" />
        <div className="container">
          <span className="badge anim-fade">Programs</span>
          <h1 className="anim-rise">Ready plans for <span className="grad">every beginner</span></h1>
          <p className="lead anim-rise delay-1">No idea where to start? Pick a plan, add it to your day with one tap and follow the steps for every move.</p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="lp-tabs" role="group" aria-label="Goal">
            {tabs.map((t) => (
              <button key={t} type="button" className={`tab ${tab === t ? "lp-active" : ""}`} aria-pressed={tab === t} onClick={() => setTab(t)}>
                {t}
              </button>
            ))}
          </div>
          <div className="grid-3" key={tab}>
            {list.map((p, i) => (
              <Reveal key={p.id} delay={i * 80} className="lp-card program-card">
                <div className="program-top">
                  <span className="program-icon" aria-hidden="true">{ICON[p.goal] || "⚡"}</span>
                  <span className="lp-pill">{p.goal}</span>
                </div>
                <h3>{p.title}</h3>
                <p className="lp-muted">{p.blurb}</p>
                <div className="program-meta">
                  <span>📊 {p.level}</span>
                  <span>🗓 {p.days.length} {p.days.length === 1 ? "session" : "sessions"}</span>
                </div>
                <p className="lp-muted" style={{ fontSize: "0.85rem" }}>{p.days[0].exercises.join(" · ")}</p>
                <Link to={cta} className="lp-btn btn-outline btn-block">{user ? "Open in the app" : "Start this plan free"}</Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
