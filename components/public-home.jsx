import Link from "next/link";
import { Wordmark } from "./identity";
import { CheckSquare, CalendarDays, Utensils, Droplets, Activity, ShieldCheck } from "lucide-react";

const features = [
  [CheckSquare, "Tasks and habits", "Plan today, repeat the habits that matter and check things off as you go."],
  [Utensils, "Meals and nutrition", "Find foods, choose a portion and keep your meals together."],
  [Droplets, "Water and movement", "Log a drink, record a walk and follow your daily routines."],
  [CalendarDays, "Your activity calendar", "See your active days and build a record of your progress."],
  [Activity, "One view of your day", "Your tasks, habits, meals and water appear together in My day."],
  [ShieldCheck, "Backups you control", "Export your journal and preview a backup before restoring it."],
];
export function PublicHome() {
  return <div className="publicHome">
    <aside className="publicSidebar"><Wordmark /><nav aria-label="Explore Log95">
      <a href="#features">What you can track</a><a href="#your-journal">Your journal</a>
      <Link href="/privacy">Privacy</Link>
    </nav><p>A little progress, every day.</p></aside>
    <main className="publicMain">
      <header><Link href="/login">Log in with Google</Link><Link className="primary publicAction" href="/register">Create account</Link></header>
      <section className="publicIntro"><span>YOUR DAY, IN ONE PLACE</span>
        <h1>Make room for what matters today.</h1>
        <p>Plan a task, build a habit, log a meal. Log95 brings your everyday routines into a journal you can keep coming back to.</p>
        <Link className="primary publicAction" href="/register">Get started with Google</Link>
        <small>Use the same verified Google account to securely sync your journal across devices.</small>
      </section>
      <section id="features" className="publicFeatures" aria-label="Log95 features">{features.map(([Icon,title,description])=>
        <article key={title}><Icon size={24} aria-hidden="true" /><h2>{title}</h2><p>{description}</p></article>)}</section>
      <section id="your-journal" className="publicJournal"><h2>Start with today.</h2><p>Add one thing you want to do. Your daily overview grows with the activities you choose, and your calendar keeps the history.</p>
        <Link href="/login">Open your journal →</Link></section>
      <footer><Link href="/privacy">Privacy</Link><a href="mailto:log95.support@gmail.com">Contact support</a></footer>
    </main>
  </div>;
}
