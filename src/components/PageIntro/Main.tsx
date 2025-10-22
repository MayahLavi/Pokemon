import { useState, useEffect } from 'react';
import Header from './Header';
import { PokemonInfo } from './PokemonInfo';
import { generateTeam } from '../../utils';
import type { Pokemon } from '../../types';
import Footer from './Footer';

interface MainProps {
  setPage: React.Dispatch<React.SetStateAction<string>>;
}

export default function Main({ setPage }: MainProps) {
  const [userTeam, setTeam] = useState<Pokemon[]>([]);
  const [selected, setSelected] = useState<number | null>(null);

  async function fetchTeam() {
    const newTeam = await generateTeam();
    if (newTeam) setTeam(newTeam);
    setSelected(null); // reset selection on new team
    return newTeam ?? [];
  }

  useEffect(() => {
    async function initTeam() {
      const stored = localStorage.getItem('userTeam');
      let parsed;
      if (stored) {
        try {
          parsed = JSON.parse(stored);
          if (parsed.length > 0) {
            setTeam(parsed);
            const user = localStorage.getItem('user');
            if (user) {
              const userStats = JSON.parse(user);
              if (!userStats.wins) userStats.wins = 0;
              if (!userStats.loses) userStats.loses = 0;
              localStorage.setItem('user', JSON.stringify(userStats));
            }
          } else {
            await fetchTeam();
          }
        } catch {
          await fetchTeam();
        }
      } else {
        await fetchTeam();
      }
    }
    initTeam();
  }, []);

  useEffect(() => {
    if (userTeam && userTeam?.length === 3) {
      const userTeamMinimal = userTeam.map((p) => ({
        id: p.id,
        name: p.name,
        img: p.image,
        movesBattle: null,
      }));
      localStorage.setItem('userTeamMinimal', JSON.stringify(userTeamMinimal));
    }
  }, [userTeam]);

  return (
    <>
      <Header setTeam={setTeam} fetchTeam={fetchTeam} />
      <PokemonInfo
        userTeam={userTeam}
        selected={selected}
        setSelected={setSelected}
      />
      <Footer setPage={setPage} />
    </>
  );
}
