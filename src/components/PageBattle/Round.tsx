import React from 'react';
import { PokemonInfoCard } from './PokemonInfoCard';
//import type { Pokemon } from '../../types';
import { calculateDamage } from '../../utils';
import Result from './Result';
import { useBattle } from './Battle';
import '../../App.css';

/*export interface RoundProps {
  //userTeam: Pokemon[];
  //compTeam: Pokemon[];
  userPokemon: Pokemon | null;
  compPokemon: Pokemon | null;
  //onBattleEnd: () => void;
}*/

export const Round: React.FC = () => {
  const { userPokemon, compPokemon } = useBattle();
  const [userResult, setUserResult] = React.useState<number | null>(null);
  const [compResult, setCompResult] = React.useState<number | null>(null);
  const [userMove, setUserMove] = React.useState<string>('');
  const [compMove, setCompMove] = React.useState<string>('');

  //console.log('length: ' + compPokemon);
  if (!userPokemon || !compPokemon) return null;
  const onMoveSelect = async (userMoveIdx: number) => {
    if (!compPokemon || !compPokemon.movesBattle) return;
    if (!userPokemon || !userPokemon.movesBattle) return;
    const compMoveIdx = Math.floor(
      Math.random() * compPokemon!.movesBattle!.length
    );
    const userDamage = await calculateDamage(
      userPokemon!,
      compPokemon!,
      userMoveIdx
      //compMoveIdx
    );
    setUserResult(userDamage);
    const compDamage = await calculateDamage(
      compPokemon!,
      userPokemon!,
      compMoveIdx
      //userMoveIdx
    );
    //console.log(compMoveIdx);
    setCompResult(compDamage);

    const battleState = JSON.parse(localStorage.getItem('battleState') || '{}');
    battleState.roundResult = {
      userResult: userDamage,
      compResult: compDamage,
      userMoveIdx,
      compMoveIdx,
    };
    battleState.pageRound = 'result';
    localStorage.setItem('battleState', JSON.stringify(battleState));
    setUserMove(userPokemon.movesBattle[userMoveIdx].name);
    setCompMove(compPokemon.movesBattle[compMoveIdx].name);
    console.log(compPokemon, userPokemon, compMoveIdx, userMoveIdx);
    console.log(userMove, compMove);
  };

  React.useEffect(() => {
    const battleState = JSON.parse(localStorage.getItem('battleState') || '{}');
    const roundResult = battleState.roundResult;
    if (roundResult) {
      setUserResult(roundResult.userResult ?? null);
      setCompResult(roundResult.compResult ?? null);
      setUserMove(
        userPokemon?.movesBattle?.[roundResult.userMoveIdx]?.name || ''
      );
      setCompMove(
        compPokemon?.movesBattle?.[roundResult.compMoveIdx]?.name || ''
      );
    }
  }, [userPokemon, compPokemon]);

  return (
    <>
      <div className={`round-container ${userResult !== null ? 'dimmed' : ''}`}>
        {userResult === null ? (
          <>
            {compPokemon && (
              <PokemonInfoCard
                pokemon={compPokemon}
                owner={'comp'}
                //onMoveSelect={onMoveSelect}
              />
            )}
            {userPokemon && (
              <PokemonInfoCard
                pokemon={userPokemon}
                owner={'user'}
                onMoveSelect={onMoveSelect}
              />
            )}
          </>
        ) : (
          <Result userResult={userResult} compResult={compResult} />
        )}
      </div>
    </>
  );
};
