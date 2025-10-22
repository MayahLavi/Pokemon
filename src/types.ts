export interface Stats {
  hp: number;
  attack: number;
  defense: number;
  specialAttack: number;
  specialDefense: number;
  speed: number;
  wins: number;
  loses: number;
}

export interface Move {
  name: string;
  power: number;
}

export interface Moves {
  move: {
    name: string;
    url: string;
  };
  version_group_details: any[];
}

export interface Pokemon {
  id: number;
  name: string;
  image: string;
  type: string;
  height: number;
  weight: number;
  stats: Stats;
  movesAll: Moves[];
  movesBattle?: Move[];
}

export interface MinimalPokemon {
  id: number;
  name: string;
  image: string;
  type: string;
  stats: Stats;
  movesBattle?: Move[];
}

export interface BattleState {
  round: number;
  pageRound: 'battle' | 'round' | 'result';
  usedPokemonsIds: number[];
  userTeamIds: number[];
  compTeamIds: number[];
  currentUserSelected: MinimalPokemon | null;
  currentCompSelected: MinimalPokemon | null;
  roundResult?: {
    userResult: number;
    compResult: number;
    userMoveIdx: number;
    compMoveIdx: number;
  } | null;
}

export interface User {
  wins: number;
  loses: number;
}
