"use client";

import { useEffect, useRef } from "react";
import type {
	GameState,
	Plant,
	PlantType,
	Position,
	Projectile,
	Zombie,
} from "../types/game";

interface GameCanvasProps {
	gameState: GameState;
	onPlacePlant: (position: Position) => void;
	selectedPlant: PlantType | null;
	onManualAttack?: () => void;
}

const GRID_ROWS = 5;
const GRID_COLS = 9;
const CELL_SIZE = 80;

export default function GameCanvas({
	gameState,
	onPlacePlant,
	selectedPlant,
	onManualAttack,
}: GameCanvasProps) {
	const canvasRef = useRef<HTMLDivElement>(null);

	const handleCellClick = (row: number, col: number) => {
		if (selectedPlant) {
			onPlacePlant({ x: col, y: row });
		}
	};

	const getPlantEmoji = (type: PlantType): string => {
		switch (type) {
			case "sunflower":
				return "🌻";
			case "peashooter":
				return "🫛";
			case "wallnut":
				return "🥜";
			default:
				return "🌱";
		}
	};

	const getZombieEmoji = (type: string): string => {
		switch (type) {
			case "basic":
				return "🧟";
			case "conehead":
				return "🧟‍♂️";
			case "buckethead":
				return "🧟‍♀️";
			default:
				return "🧟";
		}
	};

	const renderCell = (row: number, col: number) => {
		const plant = gameState.plants.find(
			(p) => p.position.x === col && p.position.y === row,
		);
		const zombie = gameState.zombies.find(
			(z) =>
				Math.floor(z.position.x) === col && Math.floor(z.position.y) === row,
		);
		const projectile = gameState.projectiles.find(
			(p) =>
				Math.floor(p.position.x) === col && Math.floor(p.position.y) === row,
		);

		const isSelected = selectedPlant && !plant && !zombie;
		const hasPlant = !!plant;
		const hasZombie = !!zombie;
		const hasProjectile = !!projectile;

		return (
			<button
				key={`${row}-${col}`}
				type="button"
				className={`flex h-20 w-20 cursor-pointer items-center justify-center border border-green-300 text-2xl ${isSelected ? "border-yellow-400 bg-yellow-200" : "bg-green-100/50"}
          ${hasPlant ? "bg-green-200" : ""}
          ${hasZombie ? "bg-red-200" : ""}hover:bg-green-200/70 transition-colors `}
				onClick={() => handleCellClick(row, col)}
				aria-label={`游戏格子 ${row + 1} 行 ${col + 1} 列`}
			>
				{hasPlant && (
					<div className="relative">
						<span>{getPlantEmoji(plant?.type)}</span>
						<div className="-top-2 -right-2 absolute flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-white text-xs">
							{plant?.health}
						</div>
					</div>
				)}
				{hasZombie && (
					<div className="relative">
						<span>{getZombieEmoji(zombie?.type)}</span>
						<div className="-top-2 -right-2 absolute flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-white text-xs">
							{zombie?.health}
						</div>
					</div>
				)}
				{hasProjectile && <div className="text-green-600">●</div>}
			</button>
		);
	};

	return (
		<div className="rounded-lg bg-green-800 p-4">
			<div className="mb-4 text-center">
				<h2 className="mb-2 font-bold text-2xl text-white">游戏区域</h2>
				<p className="text-green-200">
					{selectedPlant
						? `已选择: ${selectedPlant === "sunflower" ? "🌻" : selectedPlant === "peashooter" ? "🫛" : "🥜"}`
						: "点击植物选择，然后点击格子放置"}
				</p>
				{onManualAttack && (
					<div className="mt-3">
						<button
							type="button"
							onClick={onManualAttack}
							disabled={gameState.zombies.length === 0}
							className="rounded-lg bg-red-500 px-6 py-2 font-bold text-white transition-colors hover:bg-red-600 disabled:cursor-not-allowed disabled:bg-gray-400"
						>
							🎯 手动攻击
						</button>
						<p className="mt-1 text-green-200 text-xs">
							点击发射子弹攻击最右边的僵尸
						</p>
					</div>
				)}
			</div>

			<div className="flex justify-center">
				<div
					ref={canvasRef}
					className="grid gap-1"
					style={{
						gridTemplateColumns: `repeat(${GRID_COLS}, ${CELL_SIZE}px)`,
						gridTemplateRows: `repeat(${GRID_ROWS}, ${CELL_SIZE}px)`,
					}}
				>
					{Array.from({ length: GRID_ROWS }, (_, row) =>
						Array.from({ length: GRID_COLS }, (_, col) => renderCell(row, col)),
					)}
				</div>
			</div>

			<div className="mt-4 text-center text-green-200 text-sm">
				<p>
					第 {gameState.wave} 波 | 得分: {gameState.score}
				</p>
				<p>
					植物: {gameState.plants.length} | 僵尸: {gameState.zombies.length}
				</p>
			</div>
		</div>
	);
}
