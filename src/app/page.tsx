"use client";

import { useCallback, useEffect, useState } from "react";
import GameCanvas from "../components/GameCanvas";
import GameStats from "../components/GameStats";
import PlantSelector from "../components/PlantSelector";
import { useGameLogic } from "../hooks/useGameLogic";
import type { GameState, PlantType, Position, ZombieType } from "../types/game";

export default function HomePage() {
	const [gameState, setGameState] = useState<GameState>({
		sun: 10000,
		selectedPlant: null,
		plants: [],
		zombies: [],
		projectiles: [],
		wave: 1,
		isGameOver: false,
		score: 0,
	});

	const [gameStarted, setGameStarted] = useState(false);

	// 使用游戏逻辑钩子
	useGameLogic(gameState, setGameState);

	const startGame = () => {
		setGameStarted(true);
		setGameState((prev) => ({
			...prev,
			sun: 10000,
			wave: 1,
			score: 0,
			isGameOver: false,
		}));
	};

	const selectPlant = (plantType: PlantType) => {
		setGameState((prev) => ({ ...prev, selectedPlant: plantType }));
	};

	const placePlant = useCallback(
		(position: Position) => {
			if (!gameState.selectedPlant) return;

			const plantCost = getPlantCost(gameState.selectedPlant);
			if (gameState.sun < plantCost) return;

			// Check if position is already occupied
			const isOccupied = gameState.plants.some(
				(plant) =>
					plant.position.x === position.x && plant.position.y === position.y,
			);

			if (isOccupied) return;

			const newPlant = {
				id: Date.now().toString(),
				type: gameState.selectedPlant,
				position,
				health: getPlantHealth(gameState.selectedPlant),
				lastShot: 0,
				lastSun: 0,
			};

			setGameState((prev) => ({
				...prev,
				plants: [...prev.plants, newPlant],
				sun: prev.sun - plantCost,
				selectedPlant: null,
			}));
		},
		[gameState.selectedPlant, gameState.sun, gameState.plants],
	);

	// 手动攻击函数
	const manualAttack = useCallback(() => {
		if (gameState.zombies.length === 0) return;

		// 找到最右边的僵尸
		const rightmostZombie = gameState.zombies.reduce((rightmost, zombie) => {
			return zombie.position.x > rightmost.position.x ? zombie : rightmost;
		});

		// 在僵尸所在行发射子弹
		const projectile = {
			id: Date.now().toString(),
			position: { x: 0, y: rightmostZombie.position.y },
			damage: 50,
			speed: 3,
		};

		setGameState((prev) => ({
			...prev,
			projectiles: [...prev.projectiles, projectile],
		}));
	}, [gameState.zombies]);

	const getPlantCost = (plantType: PlantType): number => {
		switch (plantType) {
			case "sunflower":
				return 25;
			case "peashooter":
				return 100;
			case "wallnut":
				return 50;
			default:
				return 0;
		}
	};

	const getPlantHealth = (plantType: PlantType): number => {
		switch (plantType) {
			case "sunflower":
				return 80;
			case "peashooter":
				return 100;
			case "wallnut":
				return 300;
			default:
				return 100;
		}
	};

	const restartGame = () => {
		setGameStarted(false);
		setGameState({
			sun: 10000,
			selectedPlant: null,
			plants: [],
			zombies: [],
			projectiles: [],
			wave: 1,
			isGameOver: false,
			score: 0,
		});
	};

	return (
		<div className="min-h-screen bg-gradient-to-b from-green-400 to-green-600 p-4">
			<div className="mx-auto max-w-6xl">
				<h1 className="mb-6 text-center font-bold text-4xl text-white">
					🌱 植物大战僵尸 🌱
				</h1>

				{!gameStarted ? (
					<div className="text-center">
						<button
							type="button"
							onClick={startGame}
							className="rounded-lg bg-yellow-500 px-8 py-3 font-bold text-white text-xl transition-colors hover:bg-yellow-600"
						>
							开始游戏
						</button>
					</div>
				) : (
					<>
						{gameState.isGameOver && (
							<div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
								<div className="rounded-lg bg-white p-8 text-center">
									<h2 className="mb-4 font-bold text-3xl text-red-600">
										游戏结束!
									</h2>
									<p className="mb-6 text-xl">最终得分: {gameState.score}</p>
									<button
										type="button"
										onClick={restartGame}
										className="rounded-lg bg-green-500 px-6 py-3 font-bold text-lg text-white transition-colors hover:bg-green-600"
									>
										重新开始
									</button>
								</div>
							</div>
						)}

						<div className="grid grid-cols-1 gap-4 lg:grid-cols-4">
							<div className="lg:col-span-3">
								<GameCanvas
									gameState={gameState}
									onPlacePlant={placePlant}
									selectedPlant={gameState.selectedPlant}
									onManualAttack={manualAttack}
								/>
							</div>

							<div className="space-y-4">
								<GameStats gameState={gameState} />
								<PlantSelector
									selectedPlant={gameState.selectedPlant}
									onSelectPlant={selectPlant}
									sun={gameState.sun}
								/>
							</div>
						</div>
					</>
				)}
			</div>
		</div>
	);
}
