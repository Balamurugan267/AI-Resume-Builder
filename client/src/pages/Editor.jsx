import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api, { errorMessage } from '../api';
import ResumePreview from '../components/ResumePreview.jsx';

const TABS = ['Basics', 'Experience', 'Education', 'Skills', 'Projects', 'Job match'];
const blank = {
  experience: { company: '', role: '', start: '', end: '', description: '' },
  education: { school: '', degree: '', start: '', end: '' },
  projects: { name: '', link: '', description: '' },
};

function Field({ label, children }) {
  return <label className="field">{label}{children}</label>;
}

export default function Editor() {
  const { id } = useParams();
  const [resume, setResume] = useState(null);
  const [tab, setTab] = useState('Basics');
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState('');
  const [jd, setJd] = useState('');
  const [match, setMatch] = useState(null);
  const dirty = useRef(false);

  useEffect(() => {
    api.get(`/resumes/${id}`).then((r) => setResume(r.data)).catch((e) => setError(errorMessage(e)));
  }, [id]);

  // Autosave 1 second after the last change
  useEffect(() => {
    if (!resume || !dirty.current) return;
    setStatus('Saving…');
    const t = setTimeout(() => {
      api.put(`/resumes/${id}`, resume)
        .then(() => setStatus('Saved'))
        .catch((e) => setStatus(`Not saved: ${errorMessage(e)}`));
    }, 1000);
    return () => clearTimeout(t);
  }, [resume, id]);

  if (error && !resume) return <p className="center-note error">{error}</p>;
  if (!resume) return <p className="center-note">Loading…</p>;

  const change = (fn) => { dirty.current = true; setResume(fn); };
  const setTop = (k, v) => change((r) => ({ ...r, [k]: v }));
  const setPersonal = (k, v) => change((r) => ({ ...r, personal: { ...r.personal, [k]: v } }));
  const setItem = (key, i, patch) =>
    change((r) => ({ ...r, [key]: r[key].map((it, n) => (n === i ? { ...it, ...patch } : it)) }));
  const addItem = (key) => change((r) => ({ ...r, [key]: [...r[key], { ...blank[key] }] }));
  const removeItem = (key, i) => change((r) => ({ ...r, [key]: r[key].filter((_, n) => n !== i) }));

  const ai = async (name, path, body, apply) => {
    setBusy(name);
    setError('');
    try {
      const { data } = await api.post(`/ai/${path}`, body);
      apply(data);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy('');
    }
  };

  const r = resume;

  return (
    <div className="editor-page">
      <header className="topbar no-print">
        <Link to="/" className="btn ghost">← Resumes</Link>
        <input
          className="title-input"
          aria-label="Resume title"
          value={r.title}
          onChange={(e) => setTop('title', e.target.value)}
        />
        <span className="muted status">{status}</span>
        <span className="grow" />
        <select value={r.template} onChange={(e) => setTop('template', e.target.value)} aria-label="Template">
          <option value="classic">Classic</option>
          <option value="modern">Modern</option>
        </select>
        <button className="btn primary" onClick={() => window.print()}>Download PDF</button>
      </header>

      <div className="editor">
        <section className="panel no-print">
          <nav className="tabs" role="tablist">
            {TABS.map((t) => (
              <button key={t} role="tab" aria-selected={tab === t} className={tab === t ? 'on' : ''} onClick={() => setTab(t)}>
                {t}
              </button>
            ))}
          </nav>

          {error && <p className="error" role="alert">{error}</p>}

          {tab === 'Basics' && (
            <div className="form">
              <Field label="Full name"><input value={r.personal.fullName} onChange={(e) => setPersonal('fullName', e.target.value)} /></Field>
              <Field label="Job title you are targeting"><input value={r.personal.headline} onChange={(e) => setPersonal('headline', e.target.value)} /></Field>
              <div className="two">
                <Field label="Email"><input value={r.personal.email} onChange={(e) => setPersonal('email', e.target.value)} /></Field>
                <Field label="Phone"><input value={r.personal.phone} onChange={(e) => setPersonal('phone', e.target.value)} /></Field>
              </div>
              <div className="two">
                <Field label="Location"><input value={r.personal.location} onChange={(e) => setPersonal('location', e.target.value)} /></Field>
                <Field label="Website or LinkedIn"><input value={r.personal.website} onChange={(e) => setPersonal('website', e.target.value)} /></Field>
              </div>
              <Field label="Summary">
                <textarea rows={5} value={r.summary} onChange={(e) => setTop('summary', e.target.value)} />
              </Field>
              <button
                className="btn accent"
                disabled={busy === 'summary'}
                onClick={() => ai('summary', 'summary', r, (d) => setTop('summary', d.text))}
              >
                {busy === 'summary' ? 'Writing…' : 'Write summary with AI'}
              </button>
            </div>
          )}

          {tab === 'Experience' && (
            <div className="form">
              {r.experience.map((x, i) => (
                <fieldset key={i}>
                  <div className="two">
                    <Field label="Role"><input value={x.role} onChange={(e) => setItem('experience', i, { role: e.target.value })} /></Field>
                    <Field label="Company"><input value={x.company} onChange={(e) => setItem('experience', i, { company: e.target.value })} /></Field>
                  </div>
                  <div className="two">
                    <Field label="Start"><input placeholder="Jan 2022" value={x.start} onChange={(e) => setItem('experience', i, { start: e.target.value })} /></Field>
                    <Field label="End"><input placeholder="Present" value={x.end} onChange={(e) => setItem('experience', i, { end: e.target.value })} /></Field>
                  </div>
                  <Field label="What you did (rough notes are fine, one per line)">
                    <textarea rows={5} value={x.description} onChange={(e) => setItem('experience', i, { description: e.target.value })} />
                  </Field>
                  <div className="actions">
                    <button
                      className="btn accent"
                      disabled={busy === `exp${i}`}
                      onClick={() => ai(`exp${i}`, 'improve', x, (d) => setItem('experience', i, { description: d.text }))}
                    >
                      {busy === `exp${i}` ? 'Improving…' : 'Improve bullets with AI'}
                    </button>
                    <button className="btn ghost danger" onClick={() => removeItem('experience', i)}>Remove role</button>
                  </div>
                </fieldset>
              ))}
              <button className="btn" onClick={() => addItem('experience')}>Add role</button>
            </div>
          )}

          {tab === 'Education' && (
            <div className="form">
              {r.education.map((x, i) => (
                <fieldset key={i}>
                  <Field label="School"><input value={x.school} onChange={(e) => setItem('education', i, { school: e.target.value })} /></Field>
                  <Field label="Degree"><input value={x.degree} onChange={(e) => setItem('education', i, { degree: e.target.value })} /></Field>
                  <div className="two">
                    <Field label="Start"><input value={x.start} onChange={(e) => setItem('education', i, { start: e.target.value })} /></Field>
                    <Field label="End"><input value={x.end} onChange={(e) => setItem('education', i, { end: e.target.value })} /></Field>
                  </div>
                  <button className="btn ghost danger" onClick={() => removeItem('education', i)}>Remove</button>
                </fieldset>
              ))}
              <button className="btn" onClick={() => addItem('education')}>Add education</button>
            </div>
          )}

          {tab === 'Skills' && (
            <div className="form">
              <Field label="Skills (separate with commas)">
                <textarea
                  rows={4}
                  value={r.skills.join(', ')}
                  onChange={(e) => setTop('skills', e.target.value.split(',').map((s) => s.trimStart()))}
                  onBlur={() => setTop('skills', r.skills.map((s) => s.trim()).filter(Boolean))}
                />
              </Field>
              <button
                className="btn accent"
                disabled={busy === 'skills'}
                onClick={() =>
                  ai('skills', 'skills', r, (d) =>
                    setTop('skills', [...new Set([...r.skills.filter(Boolean), ...d.skills])])
                  )
                }
              >
                {busy === 'skills' ? 'Thinking…' : 'Suggest more skills with AI'}
              </button>
            </div>
          )}

          {tab === 'Projects' && (
            <div className="form">
              {r.projects.map((x, i) => (
                <fieldset key={i}>
                  <div className="two">
                    <Field label="Project name"><input value={x.name} onChange={(e) => setItem('projects', i, { name: e.target.value })} /></Field>
                    <Field label="Link"><input value={x.link} onChange={(e) => setItem('projects', i, { link: e.target.value })} /></Field>
                  </div>
                  <Field label="Description (one point per line)">
                    <textarea rows={4} value={x.description} onChange={(e) => setItem('projects', i, { description: e.target.value })} />
                  </Field>
                  <button className="btn ghost danger" onClick={() => removeItem('projects', i)}>Remove</button>
                </fieldset>
              ))}
              <button className="btn" onClick={() => addItem('projects')}>Add project</button>
            </div>
          )}

          {tab === 'Job match' && (
            <div className="form">
              <Field label="Paste the job description">
                <textarea rows={8} value={jd} onChange={(e) => setJd(e.target.value)} />
              </Field>
              <button
                className="btn accent"
                disabled={busy === 'match'}
                onClick={() => ai('match', 'match', { resume: r, jobDescription: jd }, setMatch)}
              >
                {busy === 'match' ? 'Checking…' : 'Check match'}
              </button>
              {match && (
                <div className="match">
                  <p className="score"><b>{match.score}</b>/100 keyword match</p>
                  {match.missingKeywords?.length > 0 && (
                    <>
                      <h3>Missing keywords</h3>
                      <p className="chips">{match.missingKeywords.map((k) => <span key={k}>{k}</span>)}</p>
                    </>
                  )}
                  {match.suggestions?.length > 0 && (
                    <>
                      <h3>What to change</h3>
                      <ul>{match.suggestions.map((s, i) => <li key={i}>{s}</li>)}</ul>
                    </>
                  )}
                </div>
              )}
            </div>
          )}
        </section>

        <section className="preview-wrap">
          <ResumePreview resume={r} />
        </section>
      </div>
    </div>
  );
}
