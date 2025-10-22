import React from 'react';
import type { MinimalPokemon } from '../../types';
import '../../App.css';

export interface PokemonInfoProps {
  pokemon: MinimalPokemon;
  owner: 'user' | 'comp';
  onMoveSelect?: (moveIdx: number) => void;
}

export const PokemonInfoCard: React.FC<PokemonInfoProps> = ({
  pokemon,
  owner,
  onMoveSelect,
}) => {
  const { name, image, movesBattle } = pokemon;
  //console.log(movesBattle);

  return (
    <div className={`info-round-container ${owner === 'user' ? 'user' : ''}`}>
      <div className="name-image">
        <h2 className="name">{name}</h2>
        <img src={image} alt={name} className="pokemon-image" />
      </div>
      <div className="moves-list">
        <h3>Moves:</h3>
        <ul>
          {movesBattle?.map((move, idx) =>
            owner === 'user' ? (
              <li key={idx}>
                {onMoveSelect ? (
                  <button onClick={() => onMoveSelect(idx)}>
                    {move.name} ({move.power === null ? 0 : move.power})
                  </button>
                ) : (
                  <>
                    {move.name} ({move.power === null ? 0 : move.power})
                  </>
                )}
              </li>
            ) : (
              <li key={idx}>
                {move.name} ({move.power === null ? 0 : move.power})
              </li>
            )
          )}
        </ul>
      </div>
    </div>
  );
};
