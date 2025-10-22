import React from 'react';
import type { MinimalPokemon } from '../../types';
import '../../App.css';

export interface PokemonImgProps {
  mode: 'battle' | 'round';
  handleClick: (idx: number) => void;
  usedPokemon: number[]; // now IDs
  userTeam: MinimalPokemon[];
  compTeam: MinimalPokemon[];
  userSelected: MinimalPokemon | null;
  userSetSelected: (pokemon: MinimalPokemon | null) => void;
  compSelected: MinimalPokemon | null;
}

export const PokemonImgCard: React.FC<PokemonImgProps> = ({
  userTeam,
  compTeam,
  userSelected,
  compSelected,
  userSetSelected,
  handleClick,
  usedPokemon,
  mode,
}) => (
  <div className="teams-wrapper">
    <div className="teams-setup">
      <div className="comp-team">
        {compTeam.map((pokemon, idx) => {
          // In "round" mode: only show the selected opponent
          if (
            mode === 'round' &&
            compSelected &&
            idx !== compTeam.indexOf(compSelected)
          )
            return null;

          return (
            <img
              key={idx}
              src={pokemon.image}
              alt={pokemon.name}
              className={`comp-pokemon-thumb ${
                usedPokemon.includes(pokemon.id) ? 'disabled' : ''
              }`}
            />
          );
        })}
      </div>
      <div className="VS">VS</div>
      <div className="user-team">
        {userTeam.map((pokemon, idx) => {
          // In "round" mode: only show the selected user Pokémon
          if (
            mode === 'round' &&
            userSelected &&
            idx !== userTeam.indexOf(userSelected)
          )
            return null;

          return (
            <img
              key={pokemon.name}
              src={pokemon.image}
              alt={pokemon.name}
              className={`pokemon-thumb ${
                usedPokemon.includes(pokemon.id) ? 'disabled' : ''
              }`}
              onClick={() => {
                if (mode === 'battle' && !usedPokemon.includes(pokemon.id)) {
                  userSetSelected(pokemon);
                  handleClick(idx);
                }
              }}
            />
          );
        })}
      </div>
    </div>
  </div>
);
