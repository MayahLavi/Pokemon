import React from 'react';
import type { Pokemon } from '../../types';
import '../../App.css';

export interface PokemonImgProps {
  userTeam: Pokemon[];
  selected: number | null;
  setSelected: (idx: number | null) => void;
}

export const PokemonImgCard: React.FC<PokemonImgProps> = ({
  userTeam,
  selected,
  setSelected,
}) => (
  <div className="pokemon-imgs">
    {userTeam.map((pokemon, idx) => (
      <img
        key={idx}
        src={pokemon.image}
        alt={pokemon.name}
        className={`pokemon-thumb ${selected === idx ? 'active' : ''}`}
        onClick={() => setSelected(selected === idx ? null : idx)}
      />
    ))}
  </div>
);
