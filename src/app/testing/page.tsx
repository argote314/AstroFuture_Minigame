'use client'

import React, { useState, useEffect, useCallback } from 'react';
import { GameCanvas } from './components/GameCanvas';
import { Starfield } from './components/Starfield';
import { useLayout } from '@/context/layout-context';

const App: React.FC = () => {
    const [gameState, setGameState] = useState<'menu' | 'playing' | 'gameOver'>('menu');
    const [score, setScore] = useState(0);
    const [highScore, setHighScore] = useState(0);
    const [laserEnergy, setLaserEnergy] = useState(100);
    const [isHovered, setIsHovered] = useState(false);
    const { setIsNavbarVisible } = useLayout();

    useEffect(() => {
        const storedHighScore = localStorage.getItem('highScore');
        if (storedHighScore) {
            setHighScore(parseInt(storedHighScore, 10));
        }
    }, []);

    useEffect(() => {
        if (gameState === 'playing') {
            setIsNavbarVisible(false);
        } else {
            setIsNavbarVisible(true);
        }
        return () => setIsNavbarVisible(true);
    }, [gameState, setIsNavbarVisible]);

    const handleGameOver = useCallback((finalScore: number) => {
        if (finalScore > highScore) {
            setHighScore(finalScore);
            localStorage.setItem('highScore', finalScore.toString());
        }
        setGameState('gameOver');
    }, [highScore]);

    const startGame = () => {
        setScore(0);
        setLaserEnergy(100);
        setGameState('playing');
    };

    const baseContainerStyle: React.CSSProperties = {
        position: 'relative',
        width: '100vw',
        height: '100vh',
        color: '#fff',
        fontFamily: 'Blinker, sans-serif',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
    };
    
    let containerStyle: React.CSSProperties;

    if (gameState === 'menu') {
        containerStyle = {
            ...baseContainerStyle,
            backgroundImage: 'url(https://images.unsplash.com/photo-1520034475321-cbe63696469a?fm=jpg&q=60&w=3000&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8N3x8Zm9uZG8lMjBkZSUyMHBhbnRhbGxhJTIwZGUlMjBlc3RyZWxsYXxlbnwwfHwwfHx8MA%3D%3D)',
        };
    } else if (gameState === 'playing') {
        containerStyle = {
            ...baseContainerStyle,
            backgroundImage: 'url(https://i.pinimg.com/736x/2f/66/a8/2f66a8d5db9b9d5d96789ece935fe59c.jpg)',
        };
    } else { // gameOver or other states
        containerStyle = {
            ...baseContainerStyle,
            backgroundColor: '#000',
        };
    }

    const buttonStyle: React.CSSProperties = {
        padding: '15px 35px',
        fontSize: '24px',
        cursor: 'pointer',
        backgroundColor: isHovered ? '#6A43C5' : '#4D2C91',
        color: '#fff',
        border: '2px solid #fff',
        borderRadius: '10px',
        transition: 'background-color 0.3s ease',
        boxShadow: '0 5px 15px rgba(0,0,0,0.3)',
        textTransform: 'uppercase',
        fontWeight: 'bold',
        letterSpacing: '1px',
    };

    return (
        <div style={containerStyle}>
            {gameState !== 'menu' && <Starfield />}
            {gameState === 'menu' && (
                <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', width: '100%', height: '100%', backgroundColor: 'rgba(0, 0, 0, 0.5)' }}>
                    <h1 style={{ fontSize: '48px', marginBottom: '20px' }}>Asteroid Annihilator</h1>
                    <p style={{ fontSize: '24px', marginBottom: '40px' }}>High Score: {highScore}</p>
                    <button 
                        onClick={startGame} 
                        style={buttonStyle}
                        onMouseEnter={() => setIsHovered(true)}
                        onMouseLeave={() => setIsHovered(false)}
                    >
                        Play
                    </button>
                    <div style={{ marginTop: '40px', textAlign: 'left', fontSize: '18px', background: 'rgba(0,0,0,0.4)', padding: '15px 25px', borderRadius: '10px' }}>
                        <p style={{ margin: '8px 0', fontWeight: 'bold', textAlign: 'center', textTransform: 'uppercase'}}>Instructions</p>
                        <p style={{ margin: '5px 0' }}>- Use <strong style={{color: '#facc15'}}>W, A, S, D</strong> to move.</p>
                        <p style={{ margin: '5px 0' }}>- Press <strong style={{color: '#facc15'}}>Space</strong> to shoot.</p>
                        <p style={{ margin: '5px 0' }}>- Hold <strong style={{color: '#facc15'}}>L</strong> to use the laser.</p>
                    </div>
                </div>
            )}
            {gameState === 'playing' && (
                <>
                    <GameCanvas 
                        onGameOver={handleGameOver} 
                        score={score}
                        setScore={setScore} 
                        laserEnergy={laserEnergy}
                        setLaserEnergy={setLaserEnergy}
                    />
                    <div style={{ position: 'absolute', top: 20, left: 20, fontSize: '24px' }}>
                        <div style={{marginBottom: '10px'}}>High Score: {highScore}</div>
                        <div style={{marginBottom: '10px'}}>Score: {score}</div>
                        <div style={{ width: 200, height: 20, background: '#333', border: '2px solid #fff' }}>
                            <div style={{ width: `${laserEnergy}%`, height: '100%', background: '#f00' }} />
                        </div>
                    </div>
                </>
            )}
            {gameState === 'gameOver' && (
                <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', width: '100%', height: '100%' }}>
                    <h1 style={{ fontSize: '48px', marginBottom: '20px' }}>Game Over</h1>
                     <div style={{ fontSize: '24px', marginBottom: '40px', textAlign: 'center' }}>
                        <p>High Score: {highScore}</p>
                        <p>Your Score: {score}</p>
                    </div>
                    <button onClick={startGame} style={{ padding: '15px 30px', fontSize: '24px', cursor: 'pointer', backgroundColor: '#333', color: '#fff', border: 'none' }}>
                        Play Again
                    </button>
                </div>
            )}
        </div>
    );
};

export default App;
