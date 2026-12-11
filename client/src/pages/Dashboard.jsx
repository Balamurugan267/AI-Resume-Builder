import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api, { errorMessage } from '../api';
import { useAuth } from '../context/AuthContext.jsx';

export default function Dashboard() {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  const [resumes, setResumes] = useState(null);
  const [error, setError] = useState('');

  const load = () =>
    api.get('/resumes').then((r) => setResumes(r.data)).catch((e) => setError(errorMessage(e)));
  useEffect(() => { load(); }, []);

  const create = async () => {
    try {
      const { data } = await api.post('/resumes', {});
      nav(`/resume/${data._id}`);
    } catch (e) { setError(errorMessage(e)); }
  };

  const remove = async (id) => {
    if (!window.confirm('Delete this resume? This cannot be undone.')) return;
    await api.delete(`/resumes/${id}`);
    load();
  };

  return (
    <div className="page">
      <header className="topbar">
        <strong className="brand">Resumely</strong>
        <span className="grow" />
        <span className="muted">{user?.name}</span>
        <button className="btn ghost" onClick={logout}>Log out</button>
      </header>

      <main className="dash">
        <div className="dash-head">
          <h1>Your resumes</h1>
          <button className="btn primary" onClick={create}>New resume</button>
        </div>
        {error && <p className="error">{error}</p>}
        {resumes?.length === 0 && (
          <p className="empty">No resumes yet. Create one and add your first role.</p>
        )}
        <ul className="resume-list">
          {resumes?.map((r) => (
            <li key={r._id}>
              <Link to={`/resume/${r._id}`}>
                <strong>{r.title}</strong>
                <span className="muted">
                  {r.template} template · edited {new Date(r.updatedAt).toLocaleDateString()}
                </span>
              </Link>
              <button className="btn ghost danger" onClick={() => remove(r._id)}>Delete</button>
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
}
