import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="page">
      <div className="intro">
        <h1>There is no report at this address.</h1>
        <p>The link may be cut short. Ask whoever sent it to copy it again, or check a bill of your own.</p>
        <Link href="/" className="button">
          Check my bill
        </Link>
      </div>
    </main>
  );
}
