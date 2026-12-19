import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Account() {
  const { user, updateProfile } = useAuth();
  const [fullName, setFullName] = useState(user?.full_name || '');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setNotice('');
    const name = fullName.trim();
    if (name.length < 2 || name.length > 100) {
      setError('Name must be between 2 and 100 characters.');
      return;
    }
    setSaving(true);
    try {
      await updateProfile({ full_name: name });
      setNotice('Your account details have been saved.');
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card" aria-labelledby="account-title">
        <Link to="/dashboard" className="auth-footer">← Dashboard</Link>
        <h1 id="account-title">Account settings</h1>
        <p className="auth-subtitle">Update the name shown in your workspace.</p>
        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="account-name">Full name</label>
            <input id="account-name" autoComplete="name" value={fullName} onChange={(event) => setFullName(event.target.value)} aria-describedby={error ? 'account-error' : undefined} />
          </div>
          <div className="form-group">
            <label htmlFor="account-email">Email address</label>
            <input id="account-email" type="email" value={user?.email || ''} readOnly />
          </div>
          {error && <p className="form-error" id="account-error" role="alert">{error}</p>}
          {notice && <p className="form-success" role="status">{notice}</p>}
          <button className="btn btn-primary auth-button" disabled={saving} type="submit">{saving ? 'Saving…' : 'Save changes'}</button>
        </form>
      </section>
    </main>
  );
}
