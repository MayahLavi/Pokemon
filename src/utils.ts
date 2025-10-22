import type { Pokemon, MinimalPokemon } from './types';

export const generateTeam = async () => {
  let nums = new Set<number>();
  while (nums.size < 3) {
    let n: number = Math.floor(Math.random() * 386) + 1;
    nums.add(n);
  }
  const ids = [...nums];
  let pokemonsFromAPI;
  try {
    const urls = ids.map((e) => `https://pokeapi.co/api/v2/pokemon/${e}`);
    pokemonsFromAPI = await Promise.all(urls.map((url) => fetch(url)));
    pokemonsFromAPI = await Promise.all(pokemonsFromAPI.map((r) => r.json()));
  } catch (error) {
    console.log(error);
  }
  if (pokemonsFromAPI && pokemonsFromAPI?.length == 3) {
    const newPokemons: Pokemon[] = pokemonsFromAPI.map((p) => ({
      id: p.id,
      name: p.name,
      image: p.sprites.front_default,
      type: p.types[0].type.name,
      height: p.height,
      weight: p.weight,
      stats: {
        hp: p.stats[0].base_stat,
        attack: p.stats[1].base_stat,
        defense: p.stats[2].base_stat,
        specialAttack: p.stats[3].base_stat,
        specialDefense: p.stats[4].base_stat,
        speed: p.stats[5].base_stat,
        wins: 0,
        loses: 0,
      },
      movesAll: p.moves,
    }));
    return newPokemons;
  }
};

export const generateCompTeam = async (userTeam: Pokemon[]) => {
  let original = userTeam
    .map((p) => p.id)
    .filter((id): id is number => id !== undefined);
  const originalSet = new Set<number>(original);
  let nums = new Set<number>();
  while (nums.size < 3) {
    let n: number = Math.floor(Math.random() * 386) + 1;
    if (!originalSet.has(n)) {
      nums.add(n);
    }
  }
  const ids = [...nums];
  let pokemonsFromAPI;
  try {
    const urls = ids.map((e) => `https://pokeapi.co/api/v2/pokemon/${e}`);
    pokemonsFromAPI = await Promise.all(urls.map((url) => fetch(url)));
    pokemonsFromAPI = await Promise.all(pokemonsFromAPI.map((r) => r.json()));
  } catch (error) {
    console.log(error);
  }
  if (pokemonsFromAPI && pokemonsFromAPI?.length == 3) {
    const newPokemons: Pokemon[] = pokemonsFromAPI.map((p) => ({
      id: p.id,
      name: p.name,
      image: p.sprites.front_default,
      type: p.types[0].type.name,
      height: p.height,
      weight: p.weight,
      stats: {
        hp: p.stats[0].base_stat,
        attack: p.stats[1].base_stat,
        defense: p.stats[2].base_stat,
        specialAttack: p.stats[3].base_stat,
        specialDefense: p.stats[4].base_stat,
        speed: p.stats[5].base_stat,
        wins: 0,
        loses: 0,
      },
      movesAll: p.moves,
    }));
    return newPokemons;
  }
};

export const generateMoves = async (pokemon: Pokemon) => {
  const moves = pokemon.movesAll;
  let nums = new Set<number>();
  if (moves.length <= 4) {
    for (let i = 0; i < moves.length; i++) {
      nums.add(i);
    }
  } else {
    while (nums.size < 4) {
      let n: number = Math.floor(Math.random() * moves.length) + 1;
      nums.add(n);
    }
  }
  const movesIds = [...nums];
  let moveFromAPI;
  try {
    const urls = movesIds.map((i) => moves[i].move.url);
    moveFromAPI = await Promise.all(urls.map((url) => fetch(url)));
    moveFromAPI = await Promise.all(moveFromAPI.map((r) => r.json()));
  } catch (error) {
    console.log(error);
  }

  if (moveFromAPI) {
    const move4 = moveFromAPI.map((m) => ({
      name: m.name,
      power: m.power,
    }));
    pokemon.movesBattle = move4;
  }
  return pokemon;
};

export const randomOpponent = (compTeam: Pokemon[]) => {
  const n = Math.floor(Math.random() * 3);
  return compTeam[n];
};

export const calculateDamage = async (
  attacker: MinimalPokemon,
  defender: MinimalPokemon,
  attackerMoveIdx: number
  //compMoveIdx: number
) => {
  //console.log('attacker move idx:', attackerMoveIdx);
  let MP, TF;
  if (!attacker.movesBattle) MP = 0;
  else
    MP = attacker.movesBattle[attackerMoveIdx].power
      ? attacker.movesBattle[attackerMoveIdx].power
      : 0;
  const PA = attacker.stats.attack;
  //let TF = 1;
  const PD = defender.stats.defense;

  let totalPower = 0;
  let typeDamageFromAPI;
  try {
    typeDamageFromAPI = await fetch(
      `https://pokeapi.co/api/v2/pokemon/${attacker.id}/`
    );
    typeDamageFromAPI = await typeDamageFromAPI.json();

    const userTypeUrl = typeDamageFromAPI.types[0].type.url;
    typeDamageFromAPI = await fetch(userTypeUrl);
    typeDamageFromAPI = await typeDamageFromAPI.json();
    const damageRelations = typeDamageFromAPI.damage_relations;
    if (
      damageRelations.double_damage_to.some(
        (t: { name: string }) => t.name === defender.type
      )
    ) {
      TF = 2;
      totalPower += (MP + PA) * 2 - PD;
    } else if (
      damageRelations.half_damage_to.some(
        (t: { name: string }) => t.name === defender.type
      )
    ) {
      TF = 0.5;
      totalPower += (MP + PA) / 2 - PD;
    } else if (
      damageRelations.no_damage_to.some(
        (t: { name: string }) => t.name === defender.type
      )
    ) {
      TF = 0;
      totalPower += (MP + PA) * 0 - PD;
    } else {
      TF = 1;
      totalPower += (MP + PA) * 1 - PD;
    }
  } catch (error) {
    console.log(error);
  }
  //console.log(MP, PA, TF, PD);
  return totalPower ? totalPower : 0;
};
