export type CalculatorTab = 'radier' | 'tabiqueria' | 'pintura';

export interface MaterialItem {
  id: string;
  name: string;
  spec: string;
  quantity: string;
  unit: string;
  group: string;
}

export interface SummaryMetric {
  label: string;
  value: string;
  unit: string;
  detail?: string;
}

export interface CalculationResult {
  title: string;
  subtitle: string;
  norms: string[];
  summary: SummaryMetric[];
  materials: MaterialItem[];
  notes: string[];
  siteTip: string;
}

// --- RADIER ---
export type ConcreteGrade = 'G15' | 'G20' | 'G25';
export type CementBagWeight = 25 | 42.5;
export type MeshType = 'none' | 'C92' | 'C139';

export interface RadierInput {
  length: number; // metros
  width: number; // metros
  thicknessCm: number; // cm
  baseThicknessCm: number; // cm (estabilizado / cama ripio)
  grade: ConcreteGrade;
  bagWeight: CementBagWeight;
  includePolyethylene: boolean;
  meshType: MeshType;
  includeFormwork: boolean;
  wastePercent: number;
}

// --- TABIQUERÍA ---
export type FramingSystem = 'madera' | 'metalcon';
export type WoodSection = '2x3' | '2x4';
export type MetalSection = 'C60' | 'C90';
export type StudSpacingCm = 40 | 60;
export type BoardType = 'ST' | 'RH' | 'RF';
export type BoardLengthM = 2.4 | 3.0;
export type SidesCount = 1 | 2;
export type InsulationType = 'none' | 'mineral50' | 'vidrio50' | 'vidrio80';

export interface TabiqueriaInput {
  length: number; // metros
  height: number; // metros
  system: FramingSystem;
  woodSection: WoodSection;
  metalSection: MetalSection;
  spacingCm: StudSpacingCm;
  boardType: BoardType;
  boardLength: BoardLengthM;
  sides: SidesCount;
  insulation: InsulationType;
  doors: number;
  windows: number;
  includeFinishing: boolean;
  wastePercent: number;
}

// --- PINTURA ---
export type PaintMode = 'room' | 'linear';
export type PaintType = 'latex' | 'esmalte_agua' | 'esmalte_sintetico' | 'fachada';
export type SurfaceCondition = 'lisa' | 'nueva' | 'aspera';

export interface PinturaInput {
  mode: PaintMode;
  roomLength: number; // metros
  roomWidth: number; // metros
  linearLength: number; // metros
  height: number; // metros
  includeCeiling: boolean;
  paintType: PaintType;
  condition: SurfaceCondition;
  coats: 1 | 2 | 3;
  doors: number;
  windows: number;
  includePrimer: boolean;
  includeSupplies: boolean;
  wastePercent: number;
}

export interface SavedCalculation {
  id: string;
  label: string;
  tab: CalculatorTab;
  createdAt: string;
  summaryText: string;
  payload: RadierInput | TabiqueriaInput | PinturaInput;
}
