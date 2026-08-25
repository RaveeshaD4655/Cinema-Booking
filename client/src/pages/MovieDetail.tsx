import { useEffect,useState } from 'react';
import { useParams,Link } from 'react-router-dom';
import { api } from '../services/api';

export default function MovieDetail(){
 const {id}=useParams(); const [movie,setMovie]=useState<any>(); const [shows,setShows]=useState<any[]>([]);
 useEffect(()=>{api.get('/movies').then(r=>{const m=r.data.find((x:any)=>x._id===id);setMovie(m)});api.get('/showtimes').then(r=>setShows(r.data.filter((x:any)=>x.movieId===id||x.movieId?._id===id)))},[id]);
 if(!movie)return <main className="empty-state"><p>Loading film details...</p></main>;
 return <main className="detail-page"><Link className="back-link" to="/">← Back to films</Link><div className="detail-hero"><div className="detail-poster poster poster-2">{movie.posterUrl?<img src={movie.posterUrl} alt={movie.title}/>:<strong>{movie.title}</strong>}</div><div className="detail-copy"><p className="eyebrow">FEATURE PRESENTATION</p><h1>{movie.title}</h1><p className="meta">{movie.genre} <span>•</span> {movie.duration} min <span>•</span> {movie.ageRating}</p><p>{movie.description}</p><h2>Choose a showtime</h2>{shows.length?shows.map(s=><Link className="showtime" key={s._id} to={`/showtimes/${s._id}`}><span>{new Date(s.startTime).toLocaleDateString(undefined,{weekday:'short',month:'short',day:'numeric'})}</span><strong>{new Date(s.startTime).toLocaleTimeString([], {hour:'numeric',minute:'2-digit'})}</strong><small>Rs. {s.price} · Book seats →</small></Link>):<p className="muted">No showtimes have been scheduled yet.</p>}</div></div></main>
}
