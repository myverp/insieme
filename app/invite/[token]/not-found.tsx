import Link from "next/link";
import { InsiemeLogo } from "@/app/logo";

export default function InvitationNotFound() {
  return (
    <main className="auth-shell invitation-shell">
      <section className="auth-card invitation-card">
        <div className="auth-brand"><InsiemeLogo /></div>
        <h1>This invitation link is incomplete</h1>
        <p className="invitation-copy">Ask the person who invited you to copy the full link and send it again.</p>
        <div className="invitation-auth-actions"><Link href="/">Back to Insieme</Link></div>
      </section>
    </main>
  );
}
