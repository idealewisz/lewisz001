"use client";

import type { PlantType } from "../types/game";
import { PLANT_TYPES } from "../types/game";

interface PlantSelectorProps {
	selectedPlant: PlantType | null;
	onSelectPlant: (plantType: PlantType) => void;
	sun: number;
}

export default function PlantSelector({
	selectedPlant,
	onSelectPlant,
	sun,
}: PlantSelectorProps) {
	return (
		<div className="rounded-lg bg-green-800 p-4">
			<h3 className="mb-4 text-center font-bold text-white text-xl">
				植物选择
			</h3>

			<div className="mb-4 rounded-lg bg-yellow-500 p-3 text-center">
				<div className="text-2xl">☀️</div>
				<div className="font-bold text-lg text-white">{sun}</div>
			</div>

			<div className="space-y-3">
				{PLANT_TYPES.map((plant) => {
					const canAfford = sun >= plant.cost;
					const isSelected = selectedPlant === plant.type;

					return (
						<button
							type="button"
							key={plant.type}
							onClick={() => onSelectPlant(plant.type)}
							disabled={!canAfford}
							className={`w-full rounded-lg border-2 p-3 transition-all ${
								isSelected
									? "border-yellow-400 bg-yellow-100"
									: canAfford
										? "border-green-300 bg-green-100 hover:bg-green-200"
										: "cursor-not-allowed border-gray-300 bg-gray-100 opacity-50"
							}
              `}
						>
							<div className="flex items-center justify-between">
								<div className="flex items-center space-x-3">
									<span className="text-2xl">{plant.emoji}</span>
									<div className="text-left">
										<div className="font-semibold text-gray-800">
											{plant.name}
										</div>
										<div className="text-gray-600 text-sm">
											{plant.description}
										</div>
									</div>
								</div>
								<div className="flex items-center space-x-1">
									<span className="text-yellow-600">☀️</span>
									<span
										className={`font-bold ${canAfford ? "text-yellow-600" : "text-gray-400"}`}
									>
										{plant.cost}
									</span>
								</div>
							</div>
						</button>
					);
				})}
			</div>

			<div className="mt-4 rounded-lg bg-blue-100 p-3">
				<h4 className="mb-2 font-semibold text-blue-800">游戏说明</h4>
				<ul className="space-y-1 text-blue-700 text-sm">
					<li>• 向日葵 🌻 自动产生阳光</li>
					<li>• 豌豆射手 🫛 攻击僵尸</li>
					<li>• 坚果墙 🥜 阻挡僵尸前进</li>
					<li>• 点击植物选择，再点击格子放置</li>
				</ul>
			</div>
		</div>
	);
}
