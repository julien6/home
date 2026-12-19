import React, { useState } from "react";
import { HashRouter, Link, NavLink, Route, Routes } from "react-router-dom";
import profile from "./content/profile.json";
import news from "./content/news.json";
import publications from "./content/publications.json";
import scholar from "./content/scholar.json";
import teaching from "./content/teaching.json";
import supervision from "./content/supervision.json";
import projects from "./content/projects.json";
import research from "./content/research.json";
import career from "./content/career.json";
import service from "./content/service.json";
import portrait from "./editable-stuff/js_focus_photo.jpeg";
import cv from "./editable-stuff/academic_cv.pdf";
import manuscript from "./editable-stuff/manuscript.pdf";
import jfsma from "./editable-stuff/papers/jfsma_2026.pdf";
import irit from "./assets/logos/irit.png";
import capitole from "./assets/logos/capitole.jpg";
import thales from "./assets/logos/thales_logo.png";
import snt from "./assets/logos/snt.png";
import "./portfolio.css";

const normalize = title => title.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]/g, "");
const words = title => title.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").match(/[a-z0-9]+/g) || [];
const manualTitles = publications.map(p => ({ compact: normalize(p.title), words: new Set(words(p.title)) }));
const papers = [...publications, ...scholar.publications.filter(p => {
  const title = normalize(p.title);
  const titleWords = [...new Set(words(p.title))];
  return !manualTitles.some(manual => manual.compact === title ||
    (title.length > 25 && manual.compact.includes(title)) ||
    (titleWords.length >= 6 && titleWords.filter(word => manual.words.has(word)).length / titleWords.length >= 0.9));
})].sort((a, b) => b.year - a.year);
const organizations = [
  { name: "IRIT", className: "logo-irit", url: "https://www.irit.fr/", logo: irit },
  { name: "Université Toulouse Capitole", url: "https://www.ut-capitole.fr/", logo: capitole },
  { name: "Thales", url: "https://www.thalesgroup.com/", logo: thales },
  { name: "SnT, University of Luxembourg", className: "logo-snt", url: "https://www.uni.lu/snt-en/", logo: snt },
];

function ActivityList({ items }) {
  if (!items.length) return <p className="muted">Details will be added here.</p>;
  return <div className="activity-list">{items.map((item, index) => <article className="activity" key={item.title + index}>
    <div className="activity-period">{item.period}</div>
    <div><h3>{item.url ? <a href={item.url === "local:manuscript" ? manuscript : item.url}>{item.title}</a> : item.title}</h3>{item.institution && <p className="activity-institution">{item.institution}</p>}{item.description && <p>{item.description}</p>}{item.url && <a className="text-link" href={item.url === "local:manuscript" ? manuscript : item.url}>{item.link_label || "More information"} <span aria-hidden="true">↗</span></a>}</div>
  </article>)}</div>;
}

const navigation = [
  ["/", "Home"], ["/research", "Research"], ["/publications", "Publications"],
  ["/projects", "Projects"], ["/teaching", "Teaching"], ["/supervision", "Supervision"],
  ["/service", "Service"], ["/cv", "Curriculum Vitae"], ["/news", "News"], ["/contact", "Contact"],
];

function Home() {
  return <>
    <div className="hero"><div className="hero-copy"><p className="eyebrow">{profile.role}</p><h1>{profile.name}</h1><p className="affiliation">{profile.affiliation}</p><p className="intro">{profile.intro}</p><div className="profile-links"><a href={`mailto:${profile.email}`}>Email</a><a href={cv}>Academic CV</a>{profile.scholar && <a href={profile.scholar}>Google Scholar</a>}{profile.researchgate && <a href={profile.researchgate}>ResearchGate</a>}{profile.dblp && <a href={profile.dblp}>DBLP</a>}{profile.hal && <a href={profile.hal}>HAL</a>}{profile.orcid && <a href={profile.orcid}>ORCID</a>}<a href={profile.github}>GitHub</a><a href={profile.linkedin}>LinkedIn</a></div></div><img className="portrait" src={portrait} alt={profile.name} /></div>
    <section className="home-overview"><h2>About</h2><p>{profile.about}</p><p><Link className="text-link" to="/research">Research interests →</Link></p>{news.length > 0 && <><h2>Recent news</h2><ul className="home-news">{[...news].sort((a,b) => b.date.localeCompare(a.date)).slice(0, 2).map(item => <li key={item.date + item.text}><time dateTime={item.date}>{new Date(item.date + 'T12:00:00Z').toLocaleDateString('en-GB',{month:'short',year:'numeric',timeZone:'UTC'})}</time><span>{item.text}</span></li>)}</ul><Link className="text-link" to="/news">All news →</Link></>}</section>
  </>;
}

function Page({ title, children }) {
  return <section className="section"><h1 className="page-title">{title}</h1>{children}</section>;
}

function Publications() {
  const [sort, setSort] = useState({ key: "year", direction: "descending" });
  const changeSort = key => setSort(current => ({
    key,
    direction: current.key === key ? (current.direction === "ascending" ? "descending" : "ascending") : (key === "year" ? "descending" : "ascending"),
  }));
  const sorted = [...papers].sort((a, b) => {
    const left = sort.key === "type" ? (a.type || "") : a[sort.key];
    const right = sort.key === "type" ? (b.type || "") : b[sort.key];
    if (!left && !right) return 0;
    if (!left) return 1;
    if (!right) return -1;
    const comparison = sort.key === "year" ? left - right : String(left).localeCompare(String(right), "en", { sensitivity: "base" });
    return sort.direction === "ascending" ? comparison : -comparison;
  });
  const columns = [["year", "Year"], ["title", "Publication"], ["type", "Type"]];
  return <Page title="Publications">
    <p className="bibliography-links">{profile.scholar && <a href={profile.scholar}>Google Scholar</a>}{profile.dblp && <a href={profile.dblp}>DBLP</a>}{profile.researchgate && <a href={profile.researchgate}>ResearchGate</a>}</p>
    <div className="table-scroll"><table className="publications-table"><thead><tr>{columns.map(([key, label]) => <th key={key} scope="col" aria-sort={sort.key === key ? sort.direction : undefined}><button type="button" onClick={() => changeSort(key)}>{label} <span aria-hidden="true">{sort.key === key ? (sort.direction === "ascending" ? "↑" : "↓") : "↕"}</span></button></th>)}</tr></thead>
      <tbody>{sorted.map((paper, i) => <tr key={paper.title + i}><td>{paper.year || "—"}</td><td><div className="paper-meta">{paper.venue}{paper.status && <span> · {paper.status}</span>}</div><div className="paper-title">{paper.url ? <a href={paper.url === 'local:jfsma' ? jfsma : paper.url}>{paper.title}</a> : paper.title}</div>{paper.authors && <div className="paper-authors">{paper.authors}</div>}</td><td>{paper.type || "Not specified"}</td></tr>)}</tbody>
    </table></div>
  </Page>;
}

function App() {
  return <HashRouter>
    <a className="skip-link" href="#main" onClick={event => { event.preventDefault(); document.getElementById("main").focus(); }}>Skip to content</a>
    <div className="site-layout">
      <header className="site-header"><div className="header-inner"><Link className="brand" to="/">{profile.name}</Link><nav aria-label="Main navigation">{navigation.map(([path, label]) => <NavLink key={path} to={path} end={path === "/"} className={({ isActive }) => isActive ? "active" : undefined}>{label}</NavLink>)}</nav></div></header>
      <div className="site-content"><main id="main" tabIndex="-1"><Routes>
        <Route path="/" element={<Home />} />
        <Route path="/research" element={<Page title="Research"><p>{profile.about}</p><h2 className="subheading">Research themes</h2><ul className="research-themes">{research.map(item => <li key={item.title}><strong>{item.title}.</strong> {item.description}</li>)}</ul><p><a className="text-link" href={manuscript}>Read my PhD thesis <span aria-hidden="true">↗</span></a></p><p><Link className="text-link" to="/projects">Research projects →</Link></p></Page>} />
        <Route path="/publications" element={<Publications />} />
        <Route path="/projects" element={<Page title="Projects"><p className="section-intro">Research projects, software and project websites.</p>{projects.length ? <div className="project-list">{projects.map((project, index) => <article className="project" key={project.title + index}><h2>{project.title}</h2>{project.description && <p>{project.description}</p>}{project.url && <a className="text-link" href={project.url}>{project.link_label || "Project website"} <span aria-hidden="true">↗</span></a>}</article>)}</div> : <p className="muted">Details will be added here.</p>}</Page>} />
        <Route path="/teaching" element={<Page title="Teaching"><ActivityList items={teaching} /></Page>} />
        <Route path="/supervision" element={<Page title="Supervision"><ActivityList items={supervision} /></Page>} />
        <Route path="/service" element={<Page title="Academic service"><ActivityList items={service} /></Page>} />
        <Route path="/cv" element={<Page title="Curriculum Vitae"><p><a className="text-link" href={cv}>Download academic CV (PDF) ↗</a></p>{["Positions", "Education"].map(category => <section key={category}><h2 className="subheading">{category}</h2><ActivityList items={career.filter(item => item.category === category)} /></section>)}</Page>} />
        <Route path="/news" element={<Page title="News"><div className="news-list">{[...news].sort((a,b) => b.date.localeCompare(a.date)).map(item => <article className="news-item" key={item.date + item.text}><time dateTime={item.date}>{new Date(item.date + 'T12:00:00Z').toLocaleDateString('en-GB',{month:'short',year:'numeric',timeZone:'UTC'})}</time><p>{item.text}</p></article>)}</div></Page>} />
        <Route path="/contact" element={<Page title="Contact"><p>For questions or collaborations, you can reach me at <a className="text-link" href={`mailto:${profile.email}`}>{profile.email}</a>.</p></Page>} />
        <Route path="*" element={<Page title="Page not found"><Link to="/">Return home</Link></Page>} />
      </Routes></main><footer><div className="organization-section" aria-label="Organizations"><div className="organizations">{organizations.map(org => <a href={org.url} key={org.name} aria-label={org.name}><img className={org.className} src={org.logo} alt={org.name} /></a>)}</div></div><div className="footer-inner"><span>© {new Date().getFullYear()} {profile.name}</span><a href={`mailto:${profile.email}`}>{profile.email}</a><Link to="/">Home</Link></div></footer></div>
    </div>
  </HashRouter>;
}
export default App;
