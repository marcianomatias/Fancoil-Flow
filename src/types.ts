export interface VelocityPoint {
  id: string;
  value: string;
}

export interface CalculationResults {
  averageVelocity: number;
  area: number;
  flowM3s: number;
  flowM3h: number;
}

export interface SavedCalculation {
  id: string;
  name: string;
  timestamp: number;
  width: string;
  height: string;
  equipmentTag: string;
  velocities: VelocityPoint[];
  results: CalculationResults;
}
