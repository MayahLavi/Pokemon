import React from 'react';
import type { Pokemon } from '../../types';
import '../../App.css';

export interface PokemonInfoProps {
  pokemon: Pokemon;
}

export const PokemonInfoCard: React.FC<PokemonInfoProps> = ({ pokemon }) => {
  const { name, type, height, weight, stats } = pokemon;
  const total = stats.wins + stats.loses;
  let winRateDisplay = 'No Win Rate';
  if (total !== 0) {
    const winRate = ((stats.wins / total) * 100).toFixed(1);
    winRateDisplay = `${winRate}% Win Rate`;
  }

  return (
    <div className="info-container">
      <h2 className="name">{name}</h2>
      <div className="box">
        <div className="general-container">
          <h3>Type: {type}</h3>
          <h3>Height: {height} m</h3>
          <h3>Weight: {weight} kg</h3>
        </div>
        <div className="rate-container">
          <h5>{winRateDisplay}</h5>
          <p>Wins: {stats.wins}</p>
          <p>Losses: {stats.loses}</p>
        </div>

        <div className="stats-container">
          <h3>Stats:</h3>
          <ul>
            <li>HP: {stats.hp}</li>
            <li>Attack: {stats.attack}</li>
            <li>Defense: {stats.defense}</li>
            <li>Special Attack: {stats.specialAttack}</li>
            <li>Special Defense: {stats.specialDefense}</li>
            <li>Speed: {stats.speed}</li>
          </ul>
        </div>
      </div>
    </div>
  );
};
