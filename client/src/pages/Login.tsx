import { FormEvent, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';

export default function Login() {
  const { login } = useAuth(); const nav = useNavigate();
  const [email, setEmail] = useState(''); const [password, setPassword] = useState('');
  const [error,setError]=useState(''); const [success,setSuccess]=useState(''); const [submitting,setSubmitting]=useState(false);
  async function submit(e: FormEvent) { e.preventDefault();setError('');setSuccess('');setSubmitting(true);try { await login(email, password);setSuccess('Login successful. Welcome back to CURTAIN.');setTimeout(() => nav('/'), 1200); } catch(error:any) {setError(error?.response?.data?.message || (error?.code === 'ECONNABORTED' ? 'The server took too long to respond. Please start the backend and try again.' : 'The email or password is incorrect.'));setSubmitting(false)} }
  return <form className="card auth" onSubmit={submit}><p className="eyebrow">WELCOME BACK</p><h1>Log in</h1><p className="form-intro">Pick up where your next cinema night begins.</p><label htmlFor="login-email">Email address</label><input id="login-email" name="email" type="email" placeholder="you@example.com" autoComplete="email" required value={email} onChange={e=>setEmail(e.target.value)}/><label htmlFor="login-password">Password</label><input id="login-password" name="password" type="password" placeholder="Enter your password" autoComplete="current-password" required value={password} onChange={e=>setPassword(e.target.value)}/>{error&&<p className="form-error" role="alert">{error}</p>}{success&&<p className="form-success" role="status">✓ {success}</p>}<button className="form-submit" disabled={submitting}>{submitting?'Logging in...':<>Log in <span>→</span></>}</button><p className="form-footnote">New to CURTAIN.? <Link to="/register">Create an account</Link></p></form>;
}
