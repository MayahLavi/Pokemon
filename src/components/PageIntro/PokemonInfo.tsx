import React from 'react';
import type { Pokemon } from '../../types';
import { PokemonInfoCard } from './PokemonInfoCard';
import { PokemonImgCard } from './PokemonImgCard';
import '../../App.css';

export interface PokemonsInfoProps {
  userTeam: Pokemon[];
  selected: number | null;
  setSelected: (idx: number | null) => void;
}

export const PokemonInfo: React.FC<PokemonsInfoProps> = ({
  userTeam,
  selected,
  setSelected,
}) => {
  console.log('Selected index:', selected);
  return (
    <div className="card-container">
      <div className="images-row">
        <PokemonImgCard
          userTeam={userTeam}
          selected={selected}
          setSelected={setSelected}
        />
      </div>
      <div className={`info-row ${selected === null ? 'empty' : ''}`}>
        {selected !== null && userTeam[selected] ? (
          <PokemonInfoCard pokemon={userTeam[selected]} />
        ) : (
          <div className="no-selection">no selection</div>
        )}
      </div>
    </div>
  );
};
