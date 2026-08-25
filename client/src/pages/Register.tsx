import { FormEvent, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';

export default function Register() {
  const { register } = useAuth(); const nav = useNavigate();
  const [name,setName]=useState(''); const [email,setEmail]=useState(''); const [password,setPassword]=useState('');
  const [error,setError]=useState(''); const [success,setSuccess]=useState(''); const [submitting,setSubmitting]=useState(false);
  async function submit(e:FormEvent){e.preventDefault();setError('');setSuccess('');setSubmitting(true);try{await register(name,email,password);setSuccess('Account created successfully. Welcome to CURTAIN.');setTimeout(() => nav('/'), 1200)}catch(error:any){const response=error?.response?.data;const validation=response?.errors?.[0]?.msg;setError(validation||response?.message||'The cinema server is unavailable. Start the backend and try again.');setSubmitting(false)}}
  return <form className="card auth" onSubmit={submit}><p className="eyebrow">YOUR SEAT AWAITS</p><h1>Create account</h1><p className="form-intro">Save your tickets and make every screening yours.</p><label htmlFor="register-name">Full name</label><input id="register-name" name="name" placeholder="Your full name" autoComplete="name" required value={name} onChange={e=>setName(e.target.value)}/><label htmlFor="register-email">Email address</label><input id="register-email" name="email" type="email" placeholder="you@example.com" autoComplete="email" required value={email} onChange={e=>setEmail(e.target.value)}/><label htmlFor="register-password">Password</label><input id="register-password" name="password" type="password" placeholder="At least 8 characters" autoComplete="new-password" minLength={8} required value={password} onChange={e=>setPassword(e.target.value)}/>{error&&<p className="form-error" role="alert">{error}</p>}{success&&<p className="form-success" role="status">✓ {success}</p>}<button className="form-submit" disabled={submitting}>{submitting?'Creating account...':<>Create account <span>→</span></>}</button><p className="form-footnote">Already a member? <Link to="/login">Log in</Link></p></form>;
}
