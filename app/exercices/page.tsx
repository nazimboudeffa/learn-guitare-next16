import Link from "next/link";

const exercices = [
  { slug: "metronome", title: "Métronome" },
  { slug: "note-suivie", title: "Jouer la note affichée" },
  { slug: "rythme-simple", title: "Rythme simple" }
];

export default function Exercices() {
  return (
    <main style={{ padding: 32, minHeight: '100vh', background: 'var(--background)' }}>
      <div className="card" style={{ minHeight: 400 }}>
        <Link href="/" style={{ color: 'var(--primary)', fontSize: 16, marginTop: 32, display: "inline-block" }}>← Retour accueil</Link>
        <h1 style={{ fontSize: 32, marginBottom: 24, color: 'var(--primary)' }}>Exercices</h1>
        <ul style={{ listStyle: "none", padding: 0 }}>
          {exercices.map(ex => (
            <li key={ex.slug} style={{ marginBottom: 16 }}>
              <Link href={`/exercices/${ex.slug}`} style={{
                fontSize: 22,
                color: "var(--primary)",
                textDecoration: "none",
                fontWeight: 600
              }}>
                {ex.title}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
