//import React from 'react';
import { useState } from 'react';
import type { Pokemon } from '../../types';
import { PokemonInfoCard } from './PokemonInfoCard';
import { useBattle } from './Battle';
import '../../App.css';

interface ResultProps {
  //setPage: React.Dispatch<React.SetStateAction<string>>;
  userResult: number | null;
  compResult: number | null;
}

export default function Result({ userResult, compResult }: ResultProps) {
  const [isProcessing, setIsProcessing] = useState(false);
  const { userPokemon, compPokemon, round, setPageRound, setPage } =
    useBattle();
  const isReady = userPokemon && compPokemon;
  if (!isReady || userResult === null || compResult === null) return null;

  const battleState = JSON.parse(localStorage.getItem('battleState') || '{}');
  const storedRound = battleState.roundResult;
  const userRes = storedRound?.userResult ?? 0;
  const compRes = storedRound?.compResult ?? 0;
  const userMoveIdx = storedRound?.userMoveIdx ?? 0;
  const compMoveIdx = storedRound?.compMoveIdx ?? 0;
  const userMove = userPokemon.movesBattle?.[userMoveIdx]?.name ?? '';
  const compMove = compPokemon.movesBattle?.[compMoveIdx]?.name ?? '';
  if (userRes === 0 || compRes === 0) return null;

  const winner = userRes < compRes ? 'You Lost' : 'You Won!';

  const handleOk = () => {
    if (isProcessing) return;
    setIsProcessing(true);

    const storedUser = localStorage.getItem('userTeam');
    let userTeam: Pokemon[] = storedUser ? JSON.parse(storedUser) : [];

    let wins = Number(localStorage.getItem('battleWins')) || 0;
    let loses = Number(localStorage.getItem('battleLoses')) || 0;

    // Find the user Pokémon for this round
    if (
      userPokemon &&
      compPokemon &&
      userResult !== null &&
      compResult !== null
    ) {
      const userIdx = userTeam.findIndex((p) => p.id === userPokemon.id);
      if (userIdx !== -1) {
        if (userResult >= compResult) {
          userTeam[userIdx].stats.wins += 1;
          wins += 1;
        } else {
          userTeam[userIdx].stats.loses += 1;
          loses += 1;
        }
        localStorage.setItem('userTeam', JSON.stringify(userTeam));
      }
    }
    localStorage.setItem('battleWins', String(wins));
    localStorage.setItem('battleLoses', String(loses));

    const battleState = JSON.parse(localStorage.getItem('battleState') || '{}');
    battleState.pageRound = 'battle';
    delete battleState.roundResult;
    localStorage.setItem('battleState', JSON.stringify(battleState));
    setPageRound('battle');

    // If round 3, end battle
    if (round >= 3) {
      const storedUser = localStorage.getItem('user');
      let userStats = storedUser
        ? JSON.parse(storedUser)
        : { wins: 0, loses: 0 };

      if (wins > loses) {
        userStats.wins += 1;
      } else if (loses > wins) {
        userStats.loses += 1;
      }
      localStorage.setItem('user', JSON.stringify(userStats));

      localStorage.removeItem('battleWins');
      localStorage.removeItem('battleLoses');
      localStorage.removeItem('battleState');
      console.log('wins: ', wins, 'losses: ', loses);

      setPage('home'); // back to main
    } else {
      setPageRound('battle'); // go to next round
    }
    setIsProcessing(false);
  };

  return (
    <div className={`result-container ${userResult !== null ? 'dimmed' : ''}`}>
      <div className="result-damage">
        <h3 className="damage-comp">
          {compMove} {'>>'} {compRes}
        </h3>
        <h3 className="vs">VS</h3>
        <h3 className="damage-user">
          {userMove} {'>>'} {userRes}
        </h3>
        <h2 className="winner">{winner}</h2>
        <button className="result-ok" onClick={handleOk}>
          {round >= 3 ? 'Finish' : 'Next'}
        </button>
      </div>
      {compPokemon && <PokemonInfoCard pokemon={compPokemon} owner={'comp'} />}
      {userPokemon && <PokemonInfoCard pokemon={userPokemon} owner={'user'} />}
    </div>
  );
}
