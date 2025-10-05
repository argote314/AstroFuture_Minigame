export interface Ship {
    x: number;
    y: number;
    width: number;
    height: number;
    speed: number;
}

export interface Bullet {
    x: number;
    y: number;
    width: number;
    height: number;
    speed: number;
}

export interface Asteroid {
    x: number;
    y: number;
    size: number;
    speed: number;
    color: string;
    level: number;
    hp: number;
    dx: number;
    dy: number;
}

export interface Star {
    x: number;
    y: number;
    size: number;
    speed: number;
}