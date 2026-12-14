import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import './child-companies.css';

const labels = {
  de: ['UNSERE UNTERNEHMEN', 'Gemeinsam mehr bewegen.'],
  en: ['OUR COMPANIES', 'Achieving more together.'],
  fr: ['NOS ENTREPRISES', 'Aller plus loin ensemble.'],
  es: ['NUESTRAS EMPRESAS', 'Llegar más lejos juntos.'],
};
const companies = [
  { domain: 'bm-talents.com', name: 'Black Meridian Talent Management', image: 'bm-talents.png', kind: 'talents' },
  { domain: 'wbrgmbh.com', name: 'Williams B&R GmbH', image: 'williams-bau.png', kind: 'bau' },
  { domain: 'williamsfacility.com', name: 'Williams Facility Services', image: 'williams-facility.svg', kind: 'facility' },
  { domain: 'blackmeridian-global.com', name: 'Black Meridian Sales & Consulting', kind: 'global' },
];

const introductions = {
 de: ['Vier Unternehmen.', 'Eine gemeinsame Vision.', 'Eigenständig im Profil. Verbunden durch den Anspruch, gemeinsam Zukunft zu gestalten.'],
 en: ['Four companies.', 'One shared vision.', 'Distinct in character. United by the ambition to shape the future together.'],
 fr: ['Quatre entreprises.', 'Une vision commune.', 'Des identités singulières. Une ambition commune : construire l’avenir ensemble.'],
 es: ['Cuatro empresas.', 'Una visión compartida.', 'Identidades propias. Una misma ambición: construir juntos el futuro.'],
};
export function ChildCompanies({ lang }) {
  const [label, title] = labels[lang] || labels.en;
  const [headline, emphasis, description] = introductions[lang] || introductions.en;
  return <section className="child-companies" aria-labelledby="child-companies-title">
    <div className="container">
      <div className="child-companies-heading"><div><p className="section-label"><span/>{label}</p><h2 id="child-companies-title">{headline}<br/><em>{emphasis}</em></h2></div><p className="child-companies-intro">{description}</p></div>
      <div className="child-companies-grid">
        {companies.map((company, index) => <a className={`child-company child-company--${company.kind}`} key={company.domain} href={`https://${company.domain}`} target="_blank" rel="noopener noreferrer" aria-label={`${company.name} — ${company.domain}`}>
          <div className="child-company-top" aria-hidden="true"><span>0{index + 1}</span><span className="child-company-arrow"><ArrowUpRight size={18}/></span></div>
          <div className="child-company-brand">
            {company.image ? <span className="child-company-image"><img src={`/companies/${company.image}`} alt={company.name} loading="lazy" /></span> : <span className="child-global-logo" aria-hidden="true">
              {/* Original BrandMark from the sibling sales project, components/Art.tsx. */}
              <svg viewBox="0 0 48 48" fill="none"><circle cx="24" cy="24" r="20"/><ellipse cx="24" cy="24" rx="9" ry="20"/><path d="M4 24h40M24 4v40M7 14h34M7 34h34"/></svg>
              <span>BLACK MERIDIAN<small>SALES &amp; CONSULTING</small></span>
            </span>}
          </div>
          <span className="child-company-link">{company.domain}<ArrowUpRight size={16} aria-hidden="true"/></span>
        </a>)}
      </div>
      <div className="child-companies-signature"><span>AKEEM GROUP</span><span>{title}</span></div>
    </div>
  </section>;
}
