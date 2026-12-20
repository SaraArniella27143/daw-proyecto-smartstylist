import { apiClient } from '../../services/apiClient';
import { getApiErrorMessage } from '../../shared/apiError';
import { getSchedules } from '../planner/plannerService';

function getLocalDate() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

async function getWardrobeGarments() {
  const { data } = await apiClient.get('/api/garments');
  return data.data;
}

function buildStatistics(schedules, wardrobeGarments) {
  const usageCounts = new Map(wardrobeGarments.map((garment) => [garment.id, 0]));
  const garmentsById = new Map(wardrobeGarments.map((garment) => [garment.id, garment]));
  const combinations = new Map();

  schedules.forEach((schedule) => {
    const garments = schedule.outfit.garments || [];
    const signature = garments
      .map((garment) => garment.id)
      .sort((first, second) => first - second)
      .join(',');

    garments.forEach((garment) => {
      if (!garmentsById.has(garment.id)) {
        garmentsById.set(garment.id, garment);
        usageCounts.set(garment.id, 0);
      }
      usageCounts.set(garment.id, usageCounts.get(garment.id) + 1);
    });

    if (!signature) return;

    const combination = combinations.get(signature) || {
      garments: [...garments]
        .sort((first, second) => first.id - second.id)
        .map(({ id, name }) => ({ id, name })),
      usage_count: 0,
      outfits: [],
    };
    combination.usage_count += 1;
    if (!combination.outfits.some((outfit) => outfit.id === schedule.outfit.id)) {
      combination.outfits.push({
        id: schedule.outfit.id,
        name: schedule.outfit.name,
      });
    }
    combinations.set(signature, combination);
  });

  const garmentUsage = [...garmentsById.values()].map((garment) => ({
    garment,
    usage_count: usageCounts.get(garment.id) || 0,
  }));
  const highestCount = garmentUsage.reduce(
    (highest, item) => Math.max(highest, item.usage_count),
    0,
  );
  const lowestCount = garmentUsage.some((item) => item.usage_count === 0)
    ? 0
    : garmentUsage.reduce(
      (lowest, item) => Math.min(lowest, item.usage_count),
      Number.POSITIVE_INFINITY,
    );

  return {
    total_uses: schedules.length,
    most_used_garments: highestCount
      ? garmentUsage.filter((item) => item.usage_count === highestCount)
      : [],
    least_used_garments: garmentUsage.filter((item) => item.usage_count === lowestCount),
    frequent_combinations: [...combinations.entries()]
      .sort(([firstSignature, first], [secondSignature, second]) => (
        second.usage_count - first.usage_count || firstSignature.localeCompare(secondSignature)
      ))
      .map(([, combination]) => combination),
  };
}

export async function getUsageStatistics() {
  const [schedules, garments] = await Promise.all([
    getSchedules({ to: getLocalDate() }),
    getWardrobeGarments(),
  ]);
  return buildStatistics(schedules, garments);
}

export function getUsageStatisticsErrorMessage(error) {
  return getApiErrorMessage(error, 'cargar las estadísticas');
}
