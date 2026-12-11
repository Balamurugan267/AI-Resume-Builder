const lines = (t = '') => t.split('\n').map((l) => l.replace(/^[-•*]\s*/, '').trim()).filter(Boolean);
const range = (s, e) => [s, e].filter(Boolean).join(' – ');

export default function ResumePreview({ resume }) {
  const { personal: p = {}, summary, experience = [], education = [], skills = [], projects = [] } = resume;
  const contact = [p.email, p.phone, p.location, p.website].filter(Boolean);

  return (
    <article className={`sheet ${resume.template}`}>
      <header>
        <h1>{p.fullName || 'Your name'}</h1>
        {p.headline && <p className="headline">{p.headline}</p>}
        <p className="contact">{contact.join('  |  ')}</p>
      </header>

      {summary && (
        <section>
          <h2>Summary</h2>
          <p>{summary}</p>
        </section>
      )}

      {experience.length > 0 && (
        <section>
          <h2>Experience</h2>
          {experience.map((x, i) => (
            <div className="entry" key={i}>
              <div className="row">
                <b>{x.role}{x.company && `, ${x.company}`}</b>
                <span>{range(x.start, x.end)}</span>
              </div>
              <ul>{lines(x.description).map((l, j) => <li key={j}>{l}</li>)}</ul>
            </div>
          ))}
        </section>
      )}

      {projects.length > 0 && (
        <section>
          <h2>Projects</h2>
          {projects.map((x, i) => (
            <div className="entry" key={i}>
              <div className="row"><b>{x.name}</b><span>{x.link}</span></div>
              <ul>{lines(x.description).map((l, j) => <li key={j}>{l}</li>)}</ul>
            </div>
          ))}
        </section>
      )}

      {education.length > 0 && (
        <section>
          <h2>Education</h2>
          {education.map((x, i) => (
            <div className="entry" key={i}>
              <div className="row"><b>{x.degree}</b><span>{range(x.start, x.end)}</span></div>
              <div>{x.school}</div>
            </div>
          ))}
        </section>
      )}

      {skills.length > 0 && (
        <section>
          <h2>Skills</h2>
          <p>{skills.join(', ')}</p>
        </section>
      )}
    </article>
  );
}
