import { useCallback, useEffect, useRef } from "react";
import type {
	GameState,
	Plant,
	PlantType,
	Position,
	Projectile,
	Zombie,
	ZombieType,
} from "../types/game";

export function useGameLogic(
	gameState: GameState,
	setGameState: React.Dispatch<React.SetStateAction<GameState>>,
) {
	const gameLoopRef = useRef<number | null>(null);
	const lastTimeRef = useRef<number | null>(null);

	// 生成僵尸
	const spawnZombie = useCallback(() => {
		const zombieTypes: ZombieType[] = ["basic", "conehead", "buckethead"];
		const randomType =
			zombieTypes[Math.floor(Math.random() * zombieTypes.length)];
		const randomRow = Math.floor(Math.random() * 5);

		const zombie: Zombie = {
			id: Date.now().toString(),
			type: randomType,
			position: { x: 8, y: randomRow },
			health:
				randomType === "basic" ? 100 : randomType === "conehead" ? 200 : 300,
			speed: 0.5,
			damage: 25,
			lastAttack: 0,
		};

		setGameState((prev) => ({
			...prev,
			zombies: [...prev.zombies, zombie],
		}));
	}, [setGameState]);

	// 僵尸移动
	const moveZombies = useCallback(
		(deltaTime: number) => {
			setGameState((prev) => ({
				...prev,
				zombies: prev.zombies
					.map((zombie) => ({
						...zombie,
						position: {
							...zombie.position,
							x: zombie.position.x - zombie.speed * deltaTime * 0.001,
						},
					}))
					.filter((zombie) => zombie.position.x > -1), // 移除超出边界的僵尸
			}));
		},
		[setGameState],
	);

	// 植物攻击
	const plantAttack = useCallback(
		(deltaTime: number) => {
			setGameState((prev) => {
				const newProjectiles: Projectile[] = [...prev.projectiles];

				for (const plant of prev.plants) {
					if (plant.type === "peashooter") {
						const now = Date.now();
						if (now - plant.lastShot > 1000) {
							// 每秒攻击一次
							// 检查同一行是否有僵尸
							const zombiesInRow = prev.zombies.filter(
								(zombie) =>
									Math.floor(zombie.position.y) === plant.position.y &&
									zombie.position.x > plant.position.x,
							);

							if (zombiesInRow.length > 0) {
								const projectile: Projectile = {
									id: Date.now().toString(),
									position: { ...plant.position },
									damage: 25,
									speed: 2,
								};
								newProjectiles.push(projectile);

								// 更新植物最后攻击时间
								plant.lastShot = now;
							}
						}
					}
				}

				return {
					...prev,
					projectiles: newProjectiles,
					plants: prev.plants.map((plant) => ({ ...plant })),
				};
			});
		},
		[setGameState],
	);

	// 子弹移动和碰撞检测
	const moveProjectiles = useCallback(
		(deltaTime: number) => {
			setGameState((prev) => {
				const newProjectiles = prev.projectiles
					.map((projectile) => ({
						...projectile,
						position: {
							...projectile.position,
							x: projectile.position.x + projectile.speed * deltaTime * 0.001,
						},
					}))
					.filter((projectile) => projectile.position.x < 9); // 移除超出边界的子弹

				const newZombies = [...prev.zombies];
				const newProjectilesAfterCollision = newProjectiles.filter(
					(projectile) => {
						// 检查子弹是否击中僵尸
						const hitZombie = newZombies.find(
							(zombie) =>
								Math.floor(zombie.position.y) ===
									Math.floor(projectile.position.y) &&
								Math.abs(zombie.position.x - projectile.position.x) < 0.5,
						);

						if (hitZombie) {
							hitZombie.health -= projectile.damage;
							if (hitZombie.health <= 0) {
								// 僵尸死亡，增加得分
								const zombieIndex = newZombies.indexOf(hitZombie);
								newZombies.splice(zombieIndex, 1);
								setGameState((current) => ({
									...current,
									score: current.score + 10,
								}));
							}
							return false; // 移除子弹
						}
						return true;
					},
				);

				return {
					...prev,
					projectiles: newProjectilesAfterCollision,
					zombies: newZombies,
				};
			});
		},
		[setGameState],
	);

	// 僵尸攻击植物
	const zombieAttackPlants = useCallback(
		(deltaTime: number) => {
			setGameState((prev) => {
				const newPlants = [...prev.plants];
				const newZombies = [...prev.zombies];

				for (const zombie of newZombies) {
					const now = Date.now();
					if (now - zombie.lastAttack > 1000) {
						// 每秒攻击一次
						// 检查僵尸是否与植物在同一位置
						const plantAtPosition = newPlants.find(
							(plant) =>
								plant.position.x === Math.floor(zombie.position.x) &&
								plant.position.y === Math.floor(zombie.position.y),
						);

						if (plantAtPosition) {
							plantAtPosition.health -= zombie.damage;
							zombie.lastAttack = now;

							if (plantAtPosition.health <= 0) {
								// 植物死亡
								const plantIndex = newPlants.indexOf(plantAtPosition);
								newPlants.splice(plantIndex, 1);
							}
						}
					}
				}

				return {
					...prev,
					plants: newPlants,
					zombies: newZombies,
				};
			});
		},
		[setGameState],
	);

	// 向日葵产生阳光
	const generateSun = useCallback(
		(deltaTime: number) => {
			setGameState((prev) => {
				const newPlants = [...prev.plants];
				let sunGained = 0;

				for (const plant of newPlants) {
					if (plant.type === "sunflower") {
						const now = Date.now();
						if (now - plant.lastSun > 5000) {
							// 每5秒产生阳光
							sunGained += 25;
							plant.lastSun = now;
						}
					}
				}

				return {
					...prev,
					sun: prev.sun + sunGained,
					plants: newPlants,
				};
			});
		},
		[setGameState],
	);

	// 检查游戏结束条件
	const checkGameOver = useCallback(() => {
		setGameState((prev) => {
			// 检查是否有僵尸到达最左边
			const zombieReachedLeft = prev.zombies.some(
				(zombie) => zombie.position.x <= 0,
			);

			if (zombieReachedLeft) {
				return { ...prev, isGameOver: true };
			}
			return prev;
		});
	}, [setGameState]);

	// 游戏主循环
	const gameLoop = useCallback(
		(currentTime: number) => {
			if (lastTimeRef.current === null) {
				lastTimeRef.current = currentTime;
			}

			const deltaTime = currentTime - lastTimeRef.current;
			lastTimeRef.current = currentTime;

			if (!gameState.isGameOver) {
				moveZombies(deltaTime);
				plantAttack(deltaTime);
				moveProjectiles(deltaTime);
				zombieAttackPlants(deltaTime);
				generateSun(deltaTime);
				checkGameOver();
			}

			gameLoopRef.current = requestAnimationFrame(gameLoop);
		},
		[
			gameState.isGameOver,
			moveZombies,
			plantAttack,
			moveProjectiles,
			zombieAttackPlants,
			generateSun,
			checkGameOver,
		],
	);

	// 启动游戏循环
	useEffect(() => {
		gameLoopRef.current = requestAnimationFrame(gameLoop);
		return () => {
			if (gameLoopRef.current !== null) {
				cancelAnimationFrame(gameLoopRef.current);
			}
		};
	}, [gameLoop]);

	// 僵尸生成定时器
	useEffect(() => {
		if (gameState.isGameOver) return;

		const spawnInterval = setInterval(() => {
			if (Math.random() < 0.3) {
				// 30% 概率生成僵尸
				spawnZombie();
			}
		}, 3000); // 每3秒检查一次

		return () => clearInterval(spawnInterval);
	}, [gameState.isGameOver, spawnZombie]);

	return {
		spawnZombie,
		moveZombies,
		plantAttack,
		moveProjectiles,
		zombieAttackPlants,
		generateSun,
		checkGameOver,
	};
}
