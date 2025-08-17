export type PlantType = "sunflower" | "peashooter" | "wallnut";
export type ZombieType = "basic" | "conehead" | "buckethead";

export interface Position {
	x: number;
	y: number;
}

export interface Plant {
	id: string;
	type: PlantType;
	position: Position;
	health: number;
	lastShot: number;
	lastSun: number;
}

export interface Zombie {
	id: string;
	type: ZombieType;
	position: Position;
	health: number;
	speed: number;
	damage: number;
	lastAttack: number;
}

export interface Projectile {
	id: string;
	position: Position;
	damage: number;
	speed: number;
}

export interface GameState {
	sun: number;
	selectedPlant: PlantType | null;
	plants: Plant[];
	zombies: Zombie[];
	projectiles: Projectile[];
	wave: number;
	isGameOver: boolean;
	score: number;
}

export interface PlantInfo {
	type: PlantType;
	name: string;
	cost: number;
	description: string;
	emoji: string;
}

export const PLANT_TYPES: PlantInfo[] = [
	{
		type: "sunflower",
		name: "向日葵",
		cost: 25,
		description: "产生阳光",
		emoji: "🌻",
	},
	{
		type: "peashooter",
		name: "豌豆射手",
		cost: 100,
		description: "发射豌豆攻击僵尸",
		emoji: "🫛",
	},
	{
		type: "wallnut",
		name: "坚果墙",
		cost: 50,
		description: "高生命值的防御植物",
		emoji: "🥜",
	},
];

export const ZOMBIE_TYPES = {
	basic: { health: 100, speed: 0.5, damage: 25, emoji: "🧟" },
	conehead: { health: 200, speed: 0.5, damage: 25, emoji: "🧟‍♂️" },
	buckethead: { health: 300, speed: 0.5, damage: 25, emoji: "🧟‍♀️" },
};
