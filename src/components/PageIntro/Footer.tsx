import React from 'react';
import { useState } from 'react';
import '../../App.css';

interface FooterProps {
  setPage: React.Dispatch<React.SetStateAction<string>>;
}

export default function Footer({ setPage }: FooterProps) {
  const [isProcessing, setIsProcessing] = useState(false);
  const handleBattle = () => {
    if (isProcessing) return;
    setIsProcessing(true);
    setPage('battle');
    setIsProcessing(false);
  };
  const user = localStorage.getItem('user');
  const wins = user ? JSON.parse(user).wins : 0;
  const loses = user ? JSON.parse(user).loses : 0;

  //console.log(wins, loses);
  return (
    <div className="footer-container">
      {wins === loses && wins === 0 ? (
        <h3 className="stats-team">you haven't played yet...</h3>
      ) : (
        <h3 className="stats-team">
          You won {wins} out of {wins + loses} battles
        </h3>
      )}
      <button className="battle" onClick={handleBattle}>
        Battle
      </button>
    </div>
  );
}
