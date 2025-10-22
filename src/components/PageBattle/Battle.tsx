import { createContext, useContext, useState, useEffect } from 'react';
import { generateCompTeam, randomOpponent, generateMoves } from '../../utils';
import type { Pokemon, BattleState, MinimalPokemon } from '../../types';
import { PokemonImgCard } from './PokemonImgCard';
import { Round } from './Round';
import Result from './Result';
import '../../App.css';

// -------------------- Context to share battle state ----------------
interface BattleContextType {
  userPokemon: MinimalPokemon | null;
  compPokemon: MinimalPokemon | null;
  setPage: React.Dispatch<React.SetStateAction<string>>;
  round: number;
  //setRound: React.Dispatch<React.SetStateAction<number>>;
  setPageRound: React.Dispatch<
    React.SetStateAction<'battle' | 'round' | 'result'>
  >;
}

export const BattleContext = createContext<BattleContextType | null>(null);
export const useBattle = () => useContext(BattleContext)!;

// --------------------------------------------------------------------

interface BattleProps {
  setPage: React.Dispatch<React.SetStateAction<string>>;
}

export default function Battle({ setPage }: BattleProps) {
  const [round, setRound] = useState(0);
  const [usedPokemonIds, setUsedPokemonsIds] = useState<number[]>([]);
  const [pageRound, setPageRound] = useState<'battle' | 'round' | 'result'>(
    'battle'
  );
  const [userTeam, setUserTeam] = useState<Pokemon[]>([]);
  const [compTeam, setCompTeam] = useState<Pokemon[]>([]);
  const [userSelected, userSetSelected] = useState<MinimalPokemon | null>(null);
  const [compSelected, compSetSelected] = useState<MinimalPokemon | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  // Load userTeam and saved battle
  useEffect(() => {
    const storedUser = localStorage.getItem('userTeam');
    if (!storedUser) return;

    const parsedUser: Pokemon[] = JSON.parse(storedUser);
    setUserTeam(parsedUser);
    const savedBattle = localStorage.getItem('battleState');
    if (savedBattle) {
      console.log('Loading saved battle...');
      const parsed: BattleState = JSON.parse(savedBattle);

      setRound(parsed.round);
      setUsedPokemonsIds(parsed.usedPokemonsIds);
      //setCompTeam(parsed.compTeam);
      //userSetSelected(parsed.currentUserSelected);
      //compSetSelected(parsed.currentCompSelected);
      //setPageRound(parsed.currentUserSelected !== null ? 'round' : 'battle');
      // Reconstruct user and comp team from IDs
      const loadedUserTeam = parsed.userTeamIds
        .map((id) => parsedUser.find((p) => p.id === id))
        .filter(Boolean) as Pokemon[];
      setUserTeam(loadedUserTeam);

      const storedComp = localStorage.getItem('compTeam');
      const parsedComp: Pokemon[] = storedComp ? JSON.parse(storedComp) : [];
      const loadedCompTeam = parsed.compTeamIds
        .map((id) => parsedComp.find((p) => p.id === id))
        .filter(Boolean) as Pokemon[];
      setCompTeam(loadedCompTeam);

      const userSelectedPokemon = parsed.currentUserSelected;
      const compSelectedPokemon = parsed.currentCompSelected;

      userSetSelected(userSelectedPokemon);
      compSetSelected(compSelectedPokemon);
      setIsLoading(false);

      console.log('Page: ', parsed.pageRound);
      if (parsed.pageRound) {
        setPageRound(parsed.pageRound);
      } else if (userSelectedPokemon) {
        setPageRound('round');
      } else {
        setPageRound('battle');
      }

      return;
    } else {
      console.log('No saved battle found, starting new battle.');
      localStorage.removeItem('compTeam');
      initComp();
    }

    // generate new comp team if no saved battle
    async function initComp() {
      setIsLoading(true);
      setCompTeam([]);
      userSetSelected(null);
      compSetSelected(null);
      const newTeam = await generateCompTeam(parsedUser);
      if (newTeam) setCompTeam(newTeam);
      setIsLoading(false);
    }
    //initComp();
  }, []); // Run only once on mount

  // Save compTeam automatically
  useEffect(() => {
    if (compTeam.length === 3) {
      localStorage.setItem('compTeam', JSON.stringify(compTeam));
    }
  }, [compTeam]);

  // Save battle state after every change
  useEffect(() => {
    if (!userTeam.length || !compTeam.length) return;

    const battleState: BattleState = {
      round,
      pageRound,
      usedPokemonsIds: usedPokemonIds,
      userTeamIds: userTeam.map((p) => p.id),
      compTeamIds: compTeam.map((p) => p.id),
      currentUserSelected: userSelected?.movesBattle
        ? {
            id: userSelected.id,
            name: userSelected.name,
            image: userSelected.image,
            type: userSelected.type,
            stats: userSelected.stats,
            movesBattle: userSelected.movesBattle,
          }
        : null,
      currentCompSelected: compSelected?.movesBattle
        ? {
            id: compSelected.id,
            name: compSelected.name,
            image: compSelected.image,
            type: compSelected.type,
            stats: compSelected.stats,
            movesBattle: compSelected.movesBattle,
          }
        : null,
    };
    const saved = JSON.parse(localStorage.getItem('battleState') || '{}');
    if (saved.roundResult) {
      battleState.roundResult = saved.roundResult; // preserve it
    }
    localStorage.setItem('battleState', JSON.stringify(battleState));
  }, [
    round,
    usedPokemonIds,
    userSelected,
    compSelected,
    userTeam,
    compTeam,
    pageRound,
  ]);

  useEffect(() => {
    if (userSelected && !userSelected.movesBattle) {
      const fullUserPokemon = userTeam.find((p) => p.id === userSelected?.id);
      //const fullCompPokemon = compTeam.find(p => p.id === compSelected?.id);
      generateMoves(fullUserPokemon!).then((userWithMoves) => {
        userSetSelected({
          ...userWithMoves,
          stats: userSelected.stats,
        });
        const battleState = JSON.parse(
          localStorage.getItem('battleState') || '{}'
        );
        battleState.currentUserSelected = {
          ...userWithMoves,
          stats: userSelected.stats,
        };
        localStorage.setItem('battleState', JSON.stringify(battleState));
      });
    }
  }, [userSelected]);

  useEffect(() => {
    // Only run after compSelected is set
    if (compSelected && !compSelected.movesBattle) {
      const fullCompPokemon = compTeam.find((p) => p.id === compSelected?.id);
      generateMoves(fullCompPokemon!).then((compWithMoves) => {
        compSetSelected({
          ...compWithMoves,
          stats: compSelected.stats,
        });
        // Also update localStorage battleState
        const battleState = JSON.parse(
          localStorage.getItem('battleState') || '{}'
        );
        battleState.currentCompSelected = {
          ...compWithMoves,
          stats: compSelected.stats,
        };
        localStorage.setItem('battleState', JSON.stringify(battleState));
      });
    }
  }, [compSelected]);

  // Handle user selecting a Pokémon
  const handleBattleStart = async (userIdx: number) => {
    if (isProcessing) return; // prevent multiple clicks
    setIsProcessing(true);
    const userPokemon = userTeam[userIdx];
    if (!userPokemon) {
      setIsProcessing(false);
      return;
    }

    let compPokemon = randomOpponent(compTeam);
    //console.log('Comp selected : ', compPokemon);
    while (usedPokemonIds.includes(compPokemon.id)) {
      compPokemon = randomOpponent(compTeam);
    }

    // Generate moves for both Pokémon
    const [userWithMoves, compWithMoves] = await Promise.all([
      generateMoves(userPokemon),
      generateMoves(compPokemon),
    ]);
    //console.log('User selected : ', userWithMoves);

    // Save to battle state
    setUsedPokemonsIds((prev) => [...prev, userWithMoves.id, compWithMoves.id]);

    // Show moves on screen by rendering userWithMoves and compWithMoves
    const userWithMovesMinimal: MinimalPokemon = {
      id: userWithMoves.id,
      name: userWithMoves.name,
      image: userWithMoves.image,
      type: userWithMoves.type,
      stats: userWithMoves.stats,
      movesBattle: userWithMoves.movesBattle,
    };
    const compWithMovesMinimal: MinimalPokemon = {
      id: compWithMoves.id,
      name: compWithMoves.name,
      image: compWithMoves.image,
      type: compWithMoves.type,
      stats: compWithMoves.stats,
      movesBattle: compWithMoves.movesBattle,
    };
    userSetSelected(userWithMovesMinimal);
    compSetSelected(compWithMovesMinimal);
    setPageRound('round');
    setRound((prev) => prev + 1);
    setIsProcessing(false);

    const battleState: BattleState = {
      round,
      pageRound: 'round',
      usedPokemonsIds: [...usedPokemonIds, userWithMoves.id, compWithMoves.id],
      userTeamIds: userTeam.map((p) => p.id),
      compTeamIds: compTeam.map((p) => p.id),
      currentUserSelected: userWithMovesMinimal,
      currentCompSelected: compWithMovesMinimal,
    };
    localStorage.setItem('battleState', JSON.stringify(battleState));
  };

  if (isLoading) return null;
  return (
    <BattleContext.Provider
      value={{
        userPokemon: userSelected!,
        compPokemon: compSelected!,
        setPage,
        round,
        //setRound,
        setPageRound,
      }}
    >
      {pageRound === 'battle' && (
        <PokemonImgCard
          mode="battle"
          userTeam={userTeam}
          compTeam={compTeam}
          compSelected={compSelected}
          userSelected={userSelected}
          userSetSelected={userSetSelected}
          handleClick={handleBattleStart}
          usedPokemon={usedPokemonIds}
        />
      )}{' '}
      {pageRound === 'round' && <Round />}
      {pageRound === 'result' && (
        <Result
          userResult={
            JSON.parse(localStorage.getItem('battleState') || '{}').roundResult
              ?.userResult ?? null
          }
          compResult={
            JSON.parse(localStorage.getItem('battleState') || '{}').roundResult
              ?.compResult ?? null
          }
        />
      )}
    </BattleContext.Provider>
  );
}
