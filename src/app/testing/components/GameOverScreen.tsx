interface GameOverScreenProps {
    score: number;
    onRestart: () => void;
}

export const GameOverScreen: React.FC<GameOverScreenProps> = ({ score, onRestart }) => (
    <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', textAlign: 'center', color: 'white' }}>
        <h1>Game Over</h1>
        <p>Your Score: {score}</p>
        <button onClick={onRestart} style={{ marginTop: '20px', padding: '15px 30px', fontSize: '24px', cursor: 'pointer', backgroundColor: '#f59e0b', color: 'black', border: 'none', borderRadius: '5px' }}>
            Back to Menu
        </button>
    </div>
);