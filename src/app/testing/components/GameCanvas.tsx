import React, { useRef, useEffect, useCallback } from 'react';
import { Ship, Bullet, Asteroid } from './types';
import shipImageSrc from '../../recursos_testing/nave.png';

interface GameCanvasProps {
    onGameOver: (score: number) => void;
    score: number;
    setScore: React.Dispatch<React.SetStateAction<number>>;
    laserEnergy: number;
    setLaserEnergy: React.Dispatch<React.SetStateAction<number>>;
}

const ASTEROID_LEVELS = [
    { level: 1, hp: 1, score: 5, size: 15, color: '#a1a1aa' },
    { level: 2, hp: 2, score: 10, size: 20, color: '#b97d5a' },
    { level: 3, hp: 3, score: 15, size: 25, color: '#8d8d8d' },
    { level: 4, hp: 4, score: 20, size: 30, color: '#facc15' },
    { level: 5, hp: 5, score: 25, size: 35, color: '#e5e7eb' },
];

export const GameCanvas: React.FC<GameCanvasProps> = ({ onGameOver, score, setScore, laserEnergy, setLaserEnergy }) => {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const keysPressed = useRef<{ [key: string]: boolean }>({});
    const shipRef = useRef<Ship | null>(null);
    const bulletsRef = useRef<Bullet[]>([]);
    const asteroidsRef = useRef<Asteroid[]>([]);
    const animationFrameId = useRef<number | null>(null);
    const gameTime = useRef(0);
    const lastScoreRef = useRef(0);
    const lastRechargeScore = useRef(0);
    const shipImageRef = useRef<HTMLImageElement | null>(null);
    const isLaserActive = useRef(false);
    
    const laserEnergyRef = useRef(laserEnergy);
    useEffect(() => {
        laserEnergyRef.current = laserEnergy;
    }, [laserEnergy]);

    const memoizedSetScore = useCallback(setScore, [setScore]);
    const memoizedSetLaserEnergy = useCallback(setLaserEnergy, [setLaserEnergy]);

    useEffect(() => {
        lastScoreRef.current = score;
        if (score > 0 && Math.floor(score / 500) > Math.floor(lastRechargeScore.current / 500)) {
            memoizedSetLaserEnergy(100);
            lastRechargeScore.current = score;
        }
    }, [score, memoizedSetLaserEnergy]);

    const gameLoop = useCallback(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        const ship = shipRef.current;
        if (!ship) return;
        const shipImg = shipImageRef.current;
        if (!shipImg) {
            animationFrameId.current = requestAnimationFrame(gameLoop);
            return;
        }

        gameTime.current += 1 / 60;

        if (keysPressed.current['a']) ship.x = Math.max(0, ship.x - ship.speed);
        if (keysPressed.current['d']) ship.x = Math.min(canvas.width - ship.width, ship.x + ship.speed);
        if (keysPressed.current['w']) ship.y = Math.max(0, ship.y - ship.speed);
        if (keysPressed.current['s']) ship.y = Math.min(canvas.height - ship.height, ship.y + ship.speed);

        isLaserActive.current = keysPressed.current['l'];

        if (Math.random() < 0.04) {
            const levelIndex = Math.floor(Math.random() * ASTEROID_LEVELS.length);
            const levelData = ASTEROID_LEVELS[levelIndex];
            asteroidsRef.current.push({
                ...levelData,
                x: Math.random() * canvas.width,
                y: -levelData.size,
                speed: (Math.random() * 2 + 1) * (1 + Math.floor(gameTime.current / 30)),
                dx: (Math.random() - 0.5) * 2,
                dy: 1,
            });
        }

        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(shipImg, ship.x, ship.y, ship.width, ship.height);

        if (isLaserActive.current && laserEnergyRef.current > 0) {
            memoizedSetLaserEnergy(prev => Math.max(0, prev - 0.5));
            const beamX = ship.x + ship.width / 2;

            ctx.beginPath();
            ctx.moveTo(beamX, ship.y);
            ctx.lineTo(beamX, 0);
            ctx.strokeStyle = '#f00';
            ctx.lineWidth = 8;
            ctx.globalAlpha = 0.75;
            ctx.stroke();
            ctx.globalAlpha = 1.0;

            for (let i = asteroidsRef.current.length - 1; i >= 0; i--) {
                const a = asteroidsRef.current[i];
                if (a.y < ship.y && Math.abs(a.x - beamX) < a.size + 4) {
                    memoizedSetScore(prev => prev + a.score);
                    asteroidsRef.current.splice(i, 1);
                }
            }
        }

        for (let i = bulletsRef.current.length - 1; i >= 0; i--) {
            const b = bulletsRef.current[i];
            b.y -= b.speed;
            if (b.y < 0) {
                bulletsRef.current.splice(i, 1);
            } else {
                ctx.fillStyle = '#fef08a';
                ctx.fillRect(b.x, b.y, b.width, b.height);
            }
        }

        for (let i = asteroidsRef.current.length - 1; i >= 0; i--) {
            const a = asteroidsRef.current[i];
            if (!a) continue;
            a.x += a.dx * a.speed;
            a.y += a.dy * a.speed;

            if (a.y > canvas.height + a.size) {
                asteroidsRef.current.splice(i, 1);
                continue;
            }

            if (Math.hypot(ship.x + ship.width / 2 - a.x, ship.y + ship.height / 2 - a.y) < a.size + ship.width / 3) {
                onGameOver(lastScoreRef.current);
                return;
            }

            for (let j = bulletsRef.current.length - 1; j >= 0; j--) {
                const b = bulletsRef.current[j];
                if (Math.hypot(b.x - a.x, b.y - a.y) < a.size) {
                    bulletsRef.current.splice(j, 1);
                    a.hp--;
                    if (a.hp <= 0) {
                        memoizedSetScore(prev => prev + a.score);
                        asteroidsRef.current.splice(i, 1);
                        break;
                    }
                }
            }

            if (a) {
                ctx.fillStyle = a.color;
                ctx.beginPath();
                ctx.arc(a.x, a.y, a.size, 0, Math.PI * 2);
                ctx.fill();
            }
        }
        animationFrameId.current = requestAnimationFrame(gameLoop);
    }, [onGameOver, memoizedSetScore, memoizedSetLaserEnergy]);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        shipRef.current = { x: canvas.width / 2 - 35, y: canvas.height - 100, width: 70, height: 84, speed: 8 };
        bulletsRef.current = [];
        asteroidsRef.current = [];
        gameTime.current = 0;
        lastRechargeScore.current = 0;
        memoizedSetScore(0);
        
        const img = new Image();
        img.src = shipImageSrc.src;
        img.onload = () => {
            shipImageRef.current = img;
            if (!animationFrameId.current) {
                animationFrameId.current = requestAnimationFrame(gameLoop);
            }
        };
        img.onerror = () => console.error("Failed to load ship image.");

        const handleKeyDown = (e: KeyboardEvent) => {
            const key = e.key.toLowerCase();
            keysPressed.current[key] = true;
            if (key === ' ' && shipRef.current) {
                bulletsRef.current.push({ x: shipRef.current.x + shipRef.current.width / 2 - 2, y: shipRef.current.y, width: 4, height: 10, speed: 10 });
            }
        };

        const handleKeyUp = (e: KeyboardEvent) => {
            keysPressed.current[e.key.toLowerCase()] = false;
        };

        window.addEventListener('keydown', handleKeyDown);
        window.addEventListener('keyup', handleKeyUp);

        return () => {
            if (animationFrameId.current) {
                cancelAnimationFrame(animationFrameId.current);
                animationFrameId.current = null;
            }
            window.removeEventListener('keydown', handleKeyDown);
            window.removeEventListener('keyup', handleKeyUp);
        };
    }, [gameLoop, memoizedSetScore]);

    return <canvas ref={canvasRef} style={{ display: 'block' }} />;
});
