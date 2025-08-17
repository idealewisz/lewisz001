"use client";

import type { GameState } from "../types/game";

interface GameStatsProps {
	gameState: GameState;
}

export default function GameStats({ gameState }: GameStatsProps) {
	const plantCounts = gameState.plants.reduce(
		(acc, plant) => {
			acc[plant.type] = (acc[plant.type] || 0) + 1;
			return acc;
		},
		{} as Record<string, number>,
	);

	const zombieCounts = gameState.zombies.reduce(
		(acc, zombie) => {
			acc[zombie.type] = (acc[zombie.type] || 0) + 1;
			return acc;
		},
		{} as Record<string, number>,
	);

	return (
		<div className="rounded-lg bg-green-800 p-4">
			<h3 className="mb-4 text-center font-bold text-white text-xl">
				游戏状态
			</h3>

			<div className="space-y-4">
				{/* 阳光显示 */}
				<div className="rounded-lg bg-yellow-500 p-3 text-center">
					<div className="text-2xl">☀️</div>
					<div className="font-bold text-lg text-white">{gameState.sun}</div>
					<div className="text-sm text-yellow-100">阳光</div>
				</div>

				{/* 波数显示 */}
				<div className="rounded-lg bg-blue-500 p-3 text-center">
					<div className="text-2xl">🌊</div>
					<div className="font-bold text-lg text-white">{gameState.wave}</div>
					<div className="text-blue-100 text-sm">当前波数</div>
				</div>

				{/* 得分显示 */}
				<div className="rounded-lg bg-purple-500 p-3 text-center">
					<div className="text-2xl">🏆</div>
					<div className="font-bold text-lg text-white">{gameState.score}</div>
					<div className="text-purple-100 text-sm">得分</div>
				</div>

				{/* 植物统计 */}
				<div className="rounded-lg bg-green-700 p-3">
					<h4 className="mb-2 text-center font-semibold text-white">
						植物统计
					</h4>
					<div className="space-y-1 text-green-100 text-sm">
						{Object.entries(plantCounts).map(([type, count]) => (
							<div key={type} className="flex justify-between">
								<span>
									{type === "sunflower"
										? "🌻"
										: type === "peashooter"
											? "🫛"
											: "🥜"}
									{type === "sunflower"
										? "向日葵"
										: type === "peashooter"
											? "豌豆射手"
											: "坚果墙"}
								</span>
								<span className="font-bold">{count}</span>
							</div>
						))}
						{Object.keys(plantCounts).length === 0 && (
							<div className="text-center text-green-200">暂无植物</div>
						)}
					</div>
				</div>

				{/* 僵尸统计 */}
				<div className="rounded-lg bg-red-700 p-3">
					<h4 className="mb-2 text-center font-semibold text-white">
						僵尸统计
					</h4>
					<div className="space-y-1 text-red-100 text-sm">
						{Object.entries(zombieCounts).map(([type, count]) => (
							<div key={type} className="flex justify-between">
								<span>
									{type === "basic"
										? "🧟"
										: type === "conehead"
											? "🧟‍♂️"
											: "🧟‍♀️"}
									{type === "basic"
										? "普通僵尸"
										: type === "conehead"
											? "路障僵尸"
											: "铁桶僵尸"}
								</span>
								<span className="font-bold">{count}</span>
							</div>
						))}
						{Object.keys(zombieCounts).length === 0 && (
							<div className="text-center text-red-200">暂无僵尸</div>
						)}
					</div>
				</div>

				{/* 游戏状态 */}
				<div
					className={`rounded-lg p-3 text-center ${gameState.isGameOver ? "bg-red-500" : "bg-green-500"}`}
				>
					<div className="font-semibold text-white">
						{gameState.isGameOver ? "游戏结束" : "游戏进行中"}
					</div>
				</div>
			</div>
		</div>
	);
}
