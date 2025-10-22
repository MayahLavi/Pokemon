import { useState } from 'react';
import Main from './PageIntro/Main';
import Battle from './PageBattle/Battle';

export default function Pages() {
  const [page, setPage] = useState<string>('home');

  return (
    <>
      {page === 'home' ? (
        <Main setPage={setPage} />
      ) : (
        <Battle setPage={setPage} />
      )}
    </>
  );
}
