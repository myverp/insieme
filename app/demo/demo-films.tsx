"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import styles from "./demo.module.css";

const shortlist = [
  { title: "Perfect Days", year: 2023, director: "Wim Wenders", length: "2h 5m", genre: "Drama", poster: "/demo/perfect-days.jpg", story: "Music on cassette, a camera and the trees of Tokyo give shape to Hirayama’s days. A series of unexpected visits brings his carefully tended routine into focus." },
  { title: "The Grand Budapest Hotel", year: 2014, director: "Wes Anderson", length: "1h 40m", genre: "Comedy", poster: "/demo/grand-budapest.png", story: "At a mountainside hotel between the wars, a new lobby boy follows his concierge into a chase involving a stolen painting and a disputed inheritance." },
  { title: "Arrival", year: 2016, director: "Denis Villeneuve", length: "1h 56m", genre: "Science fiction", poster: "/demo/arrival.jpg", story: "When spacecraft appear around the world, a linguist is asked to find a way to speak with their visitors before fear decides what happens next." },
];
const lastWatched = { title: "Past Lives", year: 2023, director: "Celine Song", length: "1h 46m", genre: "Drama", poster: "/demo/past-lives.png", story: "Two childhood friends meet again in New York. Over a few days together, they consider how the lives they have chosen sit alongside the one they might have shared." };

export function DemoFilms() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [selected, setSelected] = useState(shortlist[0]);

  function openFilm(film: typeof lastWatched) {
    setSelected(film);
    dialog.current?.showModal();
  }

  return (
    <>
      <h2 className={styles.sectionTitle}>On our Watchlist <span>3 films</span></h2>
      <ul className={styles.films}>
        {shortlist.map(film => (
          <li key={film.title}>
            <button type="button" className={styles.film} onClick={() => openFilm(film)} aria-haspopup="dialog">
              <Image src={film.poster} alt="" width={320} height={480} sizes="(max-width: 700px) 44vw, 260px" />
              <span className={styles.title}>{film.title}</span>
              <span className={styles.meta}>{film.year} · {film.genre} · {film.length}</span>
            </button>
          </li>
        ))}
      </ul>
      <section className={styles.history} aria-labelledby="last-film">
        <h2 className={styles.sectionTitle} id="last-film">Last watched together</h2>
        <div className={styles.entry}>
          <button type="button" onClick={() => openFilm(lastWatched)} aria-label="Open Past Lives" aria-haspopup="dialog">
            <Image src={lastWatched.poster} alt="" width={68} height={102} />
          </button>
          <div>
            <h3>Past Lives <span>2023</span></h3>
            <blockquote>“We sat through the credits just to stay with that final scene.”</blockquote>
            <p className={styles.meta}>Mia’s review · 4.5 / 5</p>
          </div>
        </div>
      </section>
      <dialog className={styles.dialog} ref={dialog} aria-labelledby="sample-film-title">
        <button type="button" className="dialog-close" aria-label="Close film details" onClick={() => dialog.current?.close()}>×</button>
        <div className={styles.detail}>
          <Image src={selected.poster} alt="" width={160} height={240} />
          <div><p className={styles.kicker}>{selected.genre}</p><h2 id="sample-film-title">{selected.title}</h2><p>{selected.director} · {selected.year} · {selected.length}</p></div>
          <p className={styles.story}>{selected.story}</p>
        </div>
      </dialog>
    </>
  );
}
