import React from 'react';
import type { Pokemon } from '../../types';
import pokeLogo from '../../assets/pokeLogo.svg';
import '../../App.css';

interface HeaderProps {
  setTeam: React.Dispatch<React.SetStateAction<Pokemon[]>>;
  fetchTeam: () => Promise<Pokemon[]>;
}

export default function Header({ setTeam, fetchTeam }: HeaderProps) {
  const handleRestart = async () => {
    localStorage.removeItem('battleState'); // clear saved battle
    localStorage.removeItem('compTeam'); // clear comp team
    localStorage.removeItem('userTeam'); // clear user team
    localStorage.removeItem('user'); // clear user stats
    localStorage.removeItem('battleWins');
    localStorage.removeItem('battleLoses');

    let newTeam;
    try {
      newTeam = await fetchTeam();
    } catch (error) {
      console.log(error);
    }

    if (newTeam) {
      setTeam(newTeam);
      localStorage.setItem('userTeam', JSON.stringify(newTeam));
    }
  };

  return (
    <div className="header-container">
      <button className="restart" onClick={handleRestart}>
        Restart
      </button>

      <img src={pokeLogo} className="poke-logo" alt="Pokémon Logo" />
    </div>
  );
}
