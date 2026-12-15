import Link from 'next/link';
export default function Home() {
  return (
    <main>
      <h1>CodeNotes</h1>
      <p className='muted'>A simple place for your team’s shared notes.</p>
      <div className='panel stack'>
        <Link className='button' href='/login'>
          Log in
        </Link>
        <Link className='button' href='/register'>
          Create account
        </Link>
      </div>
    </main>
  );
}
