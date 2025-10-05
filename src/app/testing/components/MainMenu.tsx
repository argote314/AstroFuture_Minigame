interface MainMenuProps {
    onStartGame: () => void;
}

export const MainMenu: React.FC<MainMenuProps> = ({ onStartGame }) => (
    <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', textAlign: 'center', color: 'white' }}>
        <h1>Space War</h1>
        <p>Use WASD to move, Space to shoot, L for Laser</p>
        <p>Destroy 10 asteroids to recharge the laser!</p>
        <button onClick={onStartGame} style={{ marginTop: '20px', padding: '15px 30px', fontSize: '24px', cursor: 'pointer', backgroundColor: '#f59e0b', color: 'black', border: 'none', borderRadius: '5px' }}>
            Start Game
        </button>
    </div>
);