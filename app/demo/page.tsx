import Link from "next/link";
import { InsiemeLogo } from "../logo";
import { ProfileAvatar } from "../profile/avatar";
import { ThemeToggle } from "../theme-toggle";
import { DemoFilms } from "./demo-films";
import styles from "./demo.module.css";

export default function Demo() {
  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <Link href="/" aria-label="Insieme demo"><InsiemeLogo /></Link>
        <ThemeToggle />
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
