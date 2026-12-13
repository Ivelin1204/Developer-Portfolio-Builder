import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import { ArrowUpRight, Mail, MapPin, Phone } from 'lucide-react';
import { useEffect, type CSSProperties, type ReactNode } from 'react';
import { fontById, paletteById } from '../data/options';
import { initials, longestWord, prettyUrl, safeUrl } from '../lib/data';
import { ensureFont } from '../lib/fonts';
import { framingOf } from '../data/professions';
import { DICTS, type Dict } from '../i18n';
import type { Lang, PortfolioData, Profile } from '../types';
import './portfolio.css';

interface Props {
  data: PortfolioData;
  /** Show dashed placeholders for parts that are still empty (used while building). */
  ghosts?: boolean;
}
interface TemplateProps extends Props { pf: Dict['pf'] }

const pop = {
  initial: { opacity: 0, scale: 0.82, y: 18 },
  animate: { opacity: 1, scale: 1, y: 0 },
  exit: { opacity: 0, scale: 0.9, transition: { duration: 0.14 } },
  transition: { type: 'spring' as const, stiffness: 340, damping: 26, mass: 0.9 },
};

const INK = '#17142A';
function luminance(hex: string): number {
  const n = parseInt(hex.slice(1), 16);
  const [r, g, b] = [n >> 16, (n >> 8) & 255, n & 255].map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
/** Picks ink or white, whichever has the higher contrast on `bg`. */
export function readableOn(bg: string): string {
  const l = luminance(bg);
  return (l + 0.05) / (luminance(INK) + 0.05) >= 1.05 / (l + 0.05) ? INK : '#FFFFFF';
}

export function portfolioStyle(data: PortfolioData): CSSProperties {
  const palette = paletteById(data.design.palette);
  const font = fontById(data.design.font);
  const dark = data.design.mode === 'dark';
  return {
    '--pf-accent': palette.accent,
    '--pf-on-accent': readableOn(palette.accent),
    '--pf-b1': palette.blocks[0],
    '--pf-b2': palette.blocks[1],
    '--pf-b3': palette.blocks[2],
    '--pf-on-b1': readableOn(palette.blocks[0]),
    '--pf-on-b2': readableOn(palette.blocks[1]),
    '--pf-on-b3': readableOn(palette.blocks[2]),
    '--pf-bg': dark ? '#141124' : '#FBFAFF',
    '--pf-surface': dark ? '#201C35' : '#FFFFFF',
    '--pf-text': dark ? '#F4F2FF' : '#17142A',
    '--pf-muted': dark ? '#A49FBF' : '#6E6889',
    '--pf-line': dark ? '#332E4D' : '#E6E2F5',
    '--pf-ink': dark ? '#F4F2FF' : '#17142A',
    '--pf-on-ink': dark ? '#17142A' : '#F4F2FF',
    '--pf-display': font.display,
    '--pf-body': font.body,
  } as CSSProperties;
}

/** Passes the longest word's length to CSS, which shrinks the name until that word fits. */
const fitName = (name: string) => ({ '--name-chars': longestWord(name) }) as CSSProperties;

export function contactItems(p: Profile) {
  const items: { key: string; label: ReactNode; href?: string; icon?: ReactNode }[] = [];
  if (p.email) {
    // Lets long addresses wrap after the @ instead of mid-word
    const [user, domain] = p.email.split('@');
    const label = domain ? <>{user}@<wbr />{domain}</> : p.email;
    items.push({ key: 'email', label, href: `mailto:${p.email}`, icon: <Mail size={16} /> });
  }
  if (p.github) items.push({ key: 'github', label: 'GitHub', href: safeUrl(p.github) });
  if (p.linkedin) items.push({ key: 'linkedin', label: 'LinkedIn', href: safeUrl(p.linkedin) });
  if (p.website) items.push({ key: 'website', label: prettyUrl(p.website), href: safeUrl(p.website) });
  if (p.phone) items.push({ key: 'phone', label: p.phone, href: `tel:${p.phone.replace(/\s+/g, '')}`, icon: <Phone size={16} /> });
  return items;
}

function ContactList({ p }: { p: Profile }) {
  return (
    <ul className="pf-contact">
      {contactItems(p).map((c) => (
        <li key={c.key}>
          <a href={c.href} target={c.href?.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer">
            {c.icon}<span>{c.label}</span>{c.href?.startsWith('http') && <ArrowUpRight size={15} />}
          </a>
        </li>
      ))}
    </ul>
  );
}

function Avatar({ p, className }: { p: Profile; className?: string }) {
  return p.avatar
    ? <img className={`pf-avatar ${className ?? ''}`} src={p.avatar} alt={p.name} />
    : <span className={`pf-avatar pf-avatar-initials ${className ?? ''}`} aria-hidden="true">{initials(p.name)}</span>;
}

const filledProjects = (d: PortfolioData) => d.projects.filter((x) => x.title.trim());
const filledJobs = (d: PortfolioData) => d.experience.filter((x) => x.role.trim() || x.company.trim());
const filledSchools = (d: PortfolioData) => d.education.filter((x) => x.school.trim() || x.degree.trim());
const hasContact = (p: Profile) => Boolean(p.email || p.github || p.linkedin || p.website || p.phone);

/* ================= Bento ================= */

function Bento({ data, ghosts, pf }: TemplateProps) {
  const { profile: p, skills } = data;
  const projects = filledProjects(data);
  const jobs = filledJobs(data);
  const schools = filledSchools(data);

  type Block = { key: string; className: string; node: ReactNode };
  const blocks: Block[] = [];

  blocks.push({
    key: `hero-${Boolean(p.name)}`,
    className: `b-hero ${p.name ? '' : 'is-ghost'}`,
    node: (
      <>
        <h1 className="pf-name" style={fitName(p.name || pf.yourName)}>{p.name || pf.yourName}</h1>
        <p className="pf-role">{p.role || (ghosts ? pf.whatYouDo : '')}</p>
        {p.location && <p className="pf-loc"><MapPin size={16} /> {p.location}</p>}
      </>
    ),
  });

  blocks.push({
    key: `photo-${Boolean(p.avatar || p.name)}`,
    className: `b-photo ${p.avatar ? 'has-img' : ''}`,
    node: <Avatar p={p} />,
  });

  if (p.about || ghosts) {
    blocks.push({
      key: `about-${Boolean(p.about)}`,
      className: `b-about ${p.about ? '' : 'is-ghost'}`,
      node: (
        <>
          <h2 className="pf-h">{pf.about}</h2>
          <p className="pf-lead">{p.about || pf.bioGhost}</p>
        </>
      ),
    });
  }

  if (hasContact(p)) {
    blocks.push({ key: 'contact', className: 'b-contact', node: <><h2 className="pf-h">{pf.sayHello}</h2><ContactList p={p} /></> });
  } else if (ghosts) {
    blocks.push({ key: 'contact-ghost', className: 'b-contact is-ghost', node: <><h2 className="pf-h">{pf.sayHello}</h2><p>{pf.linksGhost}</p></> });
  }

  if (skills.length || ghosts) {
    blocks.push({
      key: `skills-${skills.length > 0}`,
      className: `b-skills ${skills.length ? '' : 'is-ghost'}`,
      node: (
        <>
          <h2 className="pf-h">{pf.toolbox}</h2>
          <ul className="pf-tags">
            {(skills.length ? skills : [pf.skill, pf.skill, pf.skill]).map((s, i) => <li key={`${s}-${i}`}>{s}</li>)}
          </ul>
        </>
      ),
    });
  }

  projects.forEach((pr, i) => {
    blocks.push({
      key: `project-${pr.id}`,
      className: `b-project b-project-${i % 3} ${i === projects.length - 1 && projects.length % 2 === 1 ? 'b-wide' : ''}`,
      node: (
        <>
          <div className="pf-project-top">
            <h3>{pr.title}</h3>
            {pr.link && (
              <a href={safeUrl(pr.link)} target="_blank" rel="noopener noreferrer" aria-label={pf.open(pr.title)}>
                <ArrowUpRight size={20} />
              </a>
            )}
          </div>
          {pr.description && <p>{pr.description}</p>}
          {pr.tech && <p className="pf-tech">{pr.tech}</p>}
        </>
      ),
    });
  });
  if (!projects.length && ghosts) {
    blocks.push({ key: 'project-ghost', className: 'b-project is-ghost', node: <><h3>{pf.ghosts[framingOf(p.field)]}</h3><p>{pf.ghostText}</p></> });
  }

  if (jobs.length) {
    blocks.push({
      key: 'experience',
      className: 'b-timeline b-experience',
      node: (
        <>
          <h2 className="pf-h">{pf.experience}</h2>
          <ol className="pf-timeline">
            {jobs.map((x) => (
              <li key={x.id}>
                <span className="pf-when">{x.period}</span>
                <strong>{x.role}{x.role && x.company ? ', ' : ''}{x.company}</strong>
                {x.description && <p>{x.description}</p>}
              </li>
            ))}
          </ol>
        </>
      ),
    });
  }

  if (schools.length) {
    blocks.push({
      key: 'education',
      className: 'b-timeline b-education',
      node: (
        <>
          <h2 className="pf-h">{pf.education}</h2>
          <ol className="pf-timeline">
            {schools.map((x) => (
              <li key={x.id}>
                <span className="pf-when">{x.period}</span>
                <strong>{x.school}</strong>
                {x.degree && <p>{x.degree}</p>}
              </li>
            ))}
          </ol>
        </>
      ),
    });
  }

  return (
    <LayoutGroup>
      <div className={`bento ${jobs.length && schools.length ? 'has-both' : ''}`}>
        <AnimatePresence mode="popLayout" initial={false}>
          {blocks.map((b) => (
            <motion.section layout key={b.key} className={`pf-block ${b.className}`} {...pop}>
              {b.node}
            </motion.section>
          ))}
        </AnimatePresence>
      </div>
    </LayoutGroup>
  );
}

/* ================= Editorial ================= */

function Row({ title, children }: { title: string; children: ReactNode }) {
  return (
    <motion.section layout className="ed-row" {...pop}>
      <h2 className="ed-label">{title}</h2>
      <div className="ed-body">{children}</div>
    </motion.section>
  );
}

function Editorial({ data, ghosts, pf }: TemplateProps) {
  const { profile: p, skills } = data;
  const projects = filledProjects(data);
  const jobs = filledJobs(data);
  const schools = filledSchools(data);

  return (
    <div className="editorial">
      <header className="ed-head">
        <Avatar p={p} className="ed-avatar" />
        <h1 className={`ed-name ${p.name ? '' : 'is-ghost-text'}`} style={fitName(p.name || pf.yourName)}>{p.name || pf.yourName}</h1>
        <p className="ed-role">
          {p.role || (ghosts ? pf.whatYouDo : '')}
          {p.location && <span>{pf.roleIn(p.location)}</span>}
        </p>
      </header>
      <AnimatePresence mode="popLayout" initial={false}>
        {(p.about || ghosts) && (
          <Row key={`about-${Boolean(p.about)}`} title={pf.about}>
            <p className={`ed-lead ${p.about ? '' : 'is-ghost-text'}`}>{p.about || pf.bioGhost}</p>
          </Row>
        )}
        {projects.length > 0 && (
          <Row key={"projects"} title={pf.sections[framingOf(p.field)]}>
            {projects.map((pr) => (
              <article key={pr.id} className="ed-project">
                <h3>
                  {pr.link ? <a href={safeUrl(pr.link)} target="_blank" rel="noopener noreferrer">{pr.title}<ArrowUpRight size={22} /></a> : pr.title}
                </h3>
                {pr.description && <p>{pr.description}</p>}
                {pr.tech && <p className="pf-tech">{pr.tech}</p>}
              </article>
            ))}
          </Row>
        )}
        {jobs.length > 0 && (
          <Row key={"experience"} title={pf.experience}>
            {jobs.map((x) => (
              <div key={x.id} className="ed-entry">
                <span className="pf-when">{x.period}</span>
                <div><strong>{x.role}{x.role && x.company ? ', ' : ''}{x.company}</strong>{x.description && <p>{x.description}</p>}</div>
              </div>
            ))}
          </Row>
        )}
        {schools.length > 0 && (
          <Row key={"education"} title={pf.education}>
            {schools.map((x) => (
              <div key={x.id} className="ed-entry">
                <span className="pf-when">{x.period}</span>
                <div><strong>{x.school}</strong>{x.degree && <p>{x.degree}</p>}</div>
              </div>
            ))}
          </Row>
        )}
        {skills.length > 0 && (
          <Row key={"skills"} title={pf.toolbox}>
            <p className="ed-skills">{skills.join(' / ')}</p>
          </Row>
        )}
        {hasContact(p) && (
          <Row key={"contact"} title={pf.contact}><ContactList p={p} /></Row>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ================= Minimal ================= */

function Minimal({ data, ghosts, pf }: TemplateProps) {
  const { profile: p, skills } = data;
  const projects = filledProjects(data);
  const jobs = filledJobs(data);
  const schools = filledSchools(data);

  return (
    <div className="minimal">
      <header className="mn-head">
        <Avatar p={p} className="mn-avatar" />
        <div>
          <h1 className={p.name ? '' : 'is-ghost-text'}>{p.name || pf.yourName}</h1>
          <p className="mn-role">{p.role || (ghosts ? pf.whatYouDo : '')}{p.location && `, ${p.location}`}</p>
        </div>
      </header>
      <AnimatePresence mode="popLayout" initial={false}>
        {(p.about || ghosts) && (
          <motion.p layout key={`about-${Boolean(p.about)}`} className={`mn-about ${p.about ? '' : 'is-ghost-text'}`} {...pop}>
            {p.about || pf.bioGhost}
          </motion.p>
        )}
        {hasContact(p) && <motion.div layout key="contact" {...pop}><ContactList p={p} /></motion.div>}
        {projects.length > 0 && (
          <motion.section layout key="projects" className="mn-section" {...pop}>
            <h2>{pf.sections[framingOf(p.field)]}</h2>
            {projects.map((pr) => (
              <article key={pr.id} className="mn-item">
                <div className="mn-item-top">
                  <strong>{pr.link ? <a href={safeUrl(pr.link)} target="_blank" rel="noopener noreferrer">{pr.title}</a> : pr.title}</strong>
                  {pr.tech && <span className="pf-tech">{pr.tech}</span>}
                </div>
                {pr.description && <p>{pr.description}</p>}
              </article>
            ))}
          </motion.section>
        )}
        {jobs.length > 0 && (
          <motion.section layout key="experience" className="mn-section" {...pop}>
            <h2>{pf.experience}</h2>
            {jobs.map((x) => (
              <article key={x.id} className="mn-item">
                <div className="mn-item-top"><strong>{x.role}{x.role && x.company ? ', ' : ''}{x.company}</strong><span className="pf-when">{x.period}</span></div>
                {x.description && <p>{x.description}</p>}
              </article>
            ))}
          </motion.section>
        )}
        {schools.length > 0 && (
          <motion.section layout key="education" className="mn-section" {...pop}>
            <h2>{pf.education}</h2>
            {schools.map((x) => (
              <article key={x.id} className="mn-item">
                <div className="mn-item-top"><strong>{x.school}</strong><span className="pf-when">{x.period}</span></div>
                {x.degree && <p>{x.degree}</p>}
              </article>
            ))}
          </motion.section>
        )}
        {skills.length > 0 && (
          <motion.section layout key="skills" className="mn-section" {...pop}>
            <h2>{pf.skills}</h2>
            <ul className="pf-tags pf-tags-quiet">{skills.map((s) => <li key={s}>{s}</li>)}</ul>
          </motion.section>
        )}
      </AnimatePresence>
    </div>
  );
}

export function Portfolio({ data, ghosts, lang }: Props & { lang: Lang }) {
  useEffect(() => ensureFont(data.design.font), [data.design.font]);
  const Template = data.design.template === 'editorial' ? Editorial : data.design.template === 'minimal' ? Minimal : Bento;
  return (
    <div className={`pf pf-${data.design.template} pf-${data.design.mode}`} style={portfolioStyle(data)} lang={lang}>
      <Template data={data} ghosts={ghosts} pf={DICTS[lang].pf} />
    </div>
  );
}
