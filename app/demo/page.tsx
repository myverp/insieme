import Link from "next/link";
import { InsiemeLogo } from "../logo";

const films = [
  { title: "Perfect Days", year: "2023", note: "A quiet evening in Tokyo." },
  { title: "The Grand Budapest Hotel", year: "2014", note: "For our next comedy night." },
  { title: "Arrival", year: "2016", note: "A thoughtful science-fiction pick." },
];

export default function Demo() {
  return <main className="app-shell">
    <header className="simple-header"><Link href="/demo" className="header-brand"><InsiemeLogo /></Link><Link href="/login">Log in</Link><Link href="/signup">Create account</Link></header>
    <section aria-labelledby="demo-title">
      <h1 id="demo-title">Our next film night</h1>
      <p>A sample Watchlist, open for everyone to explore. This demo is read-only.</p>
      <ul className="film-grid">{films.map(film => <li key={film.title}><span className="poster-placeholder" role="img" aria-label={`No poster for ${film.title}`}>{film.title}</span><h2 className="film-title">{film.title}</h2><p>{film.year}</p><p>{film.note}</p></li>)}</ul>
      <p><Link href="/signup">Create your own shared Watchlist</Link></p>
    </section>
  </main>;
}
