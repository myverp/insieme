import Link from "next/link";
import { InsiemeLogo } from "../logo";
import { ProfileAvatar } from "../profile/avatar";
import { DemoFilms } from "./demo-films";
import styles from "./demo.module.css";

export default function Demo() {
  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <Link href="/demo" aria-label="Insieme demo"><InsiemeLogo /></Link>
        <nav aria-label="Account">
          <Link href="/login">Log in</Link>
          <Link className={styles.create} href="/signup">Create a Watchlist</Link>
        </nav>
      </header>
      <section aria-labelledby="demo-title">
        <div className={styles.intro}>
          <div>
            <p className={styles.kicker}>Sample Watchlist</p>
            <h1 id="demo-title">Friday film night</h1>
          </div>
          <p className={styles.members}>
            <span className={styles.avatars}><ProfileAvatar displayName="Mia" small /><ProfileAvatar displayName="Alex" small /></span>
            Mia &amp; Alex
          </p>
        </div>
        <DemoFilms />
      </section>
    </main>
  );
}
