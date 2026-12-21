import type {
  CalculationResult,
  ConcreteGrade,
  InsulationType,
  MaterialItem,
  PaintType,
  PinturaInput,
  RadierInput,
  SurfaceCondition,
  TabiqueriaInput,
} from '../types/calculators';

// Chilean number formatting (comma decimal, dot thousands)
export function formatCL(value: number, decimals = 1): string {
  if (!Number.isFinite(value)) return '0';
  return new Intl.NumberFormat('es-CL', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

export function formatIntCL(value: number): string {
  if (!Number.isFinite(value)) return '0';
  return new Intl.NumberFormat('es-CL', {
    maximumFractionDigits: 0,
  }).format(Math.ceil(value));
}

// --- DOSIFICACIONES CHILENAS DE HORMIGÓN (NCh 170 / NCh 163 / NCh 148) ---
// Valores por m³ de hormigón fabricado en obra (áridos secos/húmedos estándar)
const CONCRETE_SPECS: Record<
  ConcreteGrade,
  {
    label: string;
    oldName: string;
    use: string;
    cementKgPerM3: number;
    sandM3PerM3: number;
    gravelM3PerM3: number;
    waterLPerM3: number;
  }
> = {
  G15: {
    label: 'G15 (H20)',
    oldName: '200 kg/cm²',
    use: 'Terrazas, patios y radieres peatonales',
    cementKgPerM3: 300,
    sandM3PerM3: 0.50,
    gravelM3PerM3: 0.78,
    waterLPerM3: 170,
  },
  G20: {
    label: 'G20 (H25)',
    oldName: '250 kg/cm²',
    use: 'Piso interior de vivienda y ampliaciones',
    cementKgPerM3: 350,
    sandM3PerM3: 0.47,
    gravelM3PerM3: 0.75,
    waterLPerM3: 180,
  },
  G25: {
    label: 'G25 (H30)',
    oldName: '300 kg/cm²',
    use: 'Estacionamiento, taller o carga liviana',
    cementKgPerM3: 400,
    sandM3PerM3: 0.44,
    gravelM3PerM3: 0.73,
    waterLPerM3: 190,
  },
};

export function getConcreteSpec(grade: ConcreteGrade) {
  return CONCRETE_SPECS[grade];
}

export function calculateRadier(input: RadierInput): CalculationResult {
  const length = Math.max(0, input.length);
  const width = Math.max(0, input.width);
  const thicknessM = Math.max(0, input.thicknessCm) / 100;
  const baseThicknessM = Math.max(0, input.baseThicknessCm) / 100;
  const wasteFactor = 1 + Math.max(0, input.wastePercent) / 100;

  const area = length * width;
  const perimeter = 2 * (length + width);
  const concreteVolumeNet = area * thicknessM;
  const concreteVolume = concreteVolumeNet * wasteFactor;

  const spec = CONCRETE_SPECS[input.grade];
  const cementKg = concreteVolume * spec.cementKgPerM3;
  const cementBags = Math.ceil(cementKg / input.bagWeight);
  const sandM3 = concreteVolume * spec.sandM3PerM3;
  const gravelM3 = concreteVolume * spec.gravelM3PerM3;
  const waterL = Math.round(concreteVolume * spec.waterLPerM3);

  // Base estabilizada / cama de ripio (factor 1,25 por compactación)
  const baseM3 = area * baseThicknessM * 1.25;

  // Polietileno 200 micrones (15% por traslape y retorno en bordes)
  const polyM2 = input.includePolyethylene ? area * 1.15 : 0;

  // Malla Acma estándar Chile: paño 2,60 x 5,00 m = 13,0 m² (~11,2 m² útil con traslape)
  const meshSheets = input.meshType === 'none' ? 0 : Math.ceil((area * 1.15) / 13);
  const spacers = input.meshType === 'none' ? 0 : Math.ceil(area * 4);

  // Moldaje perimetral en pino bruto 1"x5" o 1"x4" (largo comercial 3,20 m)
  const moldBoardHeight = input.thicknessCm > 10 ? '1"×6"' : '1"×5"';
  const moldBoards = input.includeFormwork ? Math.ceil((perimeter * 1.08) / 3.2) : 0;
  const stakes = input.includeFormwork ? Math.ceil(perimeter / 1.0) + 4 : 0;

  const materials: MaterialItem[] = [
    {
      id: 'cemento',
      name: `Cemento (${input.bagWeight === 25 ? '25 kg' : '42,5 kg'})`,
      spec: `Grado ${spec.label} · ${formatIntCL(spec.cementKgPerM3)} kg/m³ (NCh 148)`,
      quantity: formatIntCL(cementBags),
      unit: cementBags === 1 ? 'saco' : 'sacos',
      group: 'Hormigón',
    },
    {
      id: 'arena',
      name: 'Arena gruesa lavada',
      spec: 'Libre de tierra o materia orgánica (NCh 163)',
      quantity: formatCL(sandM3, 2),
      unit: 'm³',
      group: 'Hormigón',
    },
    {
      id: 'ripio',
      name: 'Ripio / Gravilla',
      spec: 'Tamaño máx. 20 mm / 3/4" (NCh 163)',
      quantity: formatCL(gravelM3, 2),
      unit: 'm³',
      group: 'Hormigón',
    },
    {
      id: 'agua',
      name: 'Agua potable limpia',
      spec: `Aprox. ${formatIntCL(spec.waterLPerM3)} L/m³ (relación agua/cemento)`,
      quantity: formatIntCL(waterL),
      unit: 'litros',
      group: 'Hormigón',
    },
  ];

  if (input.baseThicknessCm > 0) {
    materials.push({
      id: 'base',
      name: 'Base estabilizada o ripio grueso',
      spec: `Capa compactada de ${input.baseThicknessCm} cm (incluye 25% compactación)`,
      quantity: formatCL(baseM3, 2),
      unit: 'm³',
      group: 'Preparación y base',
    });
  }

  if (input.includePolyethylene) {
    materials.push({
      id: 'polietileno',
      name: 'Polietileno barrera de humedad',
      spec: '200 micrones (0,2 mm) · incluye 15% traslape y bordes',
      quantity: formatCL(polyM2, 1),
      unit: 'm²',
      group: 'Preparación y base',
    });
  }

  if (input.meshType !== 'none') {
    const meshSpec =
      input.meshType === 'C92'
        ? 'C-92 (4,2 mm c/15 cm) · paño 2,60×5,00 m (NCh 218)'
        : 'C-139 (5,0 mm c/15 cm) · paño 2,60×5,00 m (NCh 218)';
    materials.push({
      id: 'malla',
      name: `Malla electrosoldada Acma ${input.meshType}`,
      spec: meshSpec,
      quantity: formatIntCL(meshSheets),
      unit: meshSheets === 1 ? 'paño' : 'paños',
      group: 'Enfierradura',
    });
    materials.push({
      id: 'separadores',
      name: 'Separadores (calugas)',
      spec: 'Altura 3 a 4 cm para levantar la malla del polietileno',
      quantity: formatIntCL(spacers),
      unit: 'un.',
      group: 'Enfierradura',
    });
    materials.push({
      id: 'alambre',
      name: 'Alambre negro N°18',
      spec: 'Para amarrar traslapes de malla Acma',
      quantity: formatCL(Math.max(1, meshSheets * 0.4), 1),
      unit: 'kg',
      group: 'Enfierradura',
    });
  }

  if (input.includeFormwork) {
    materials.push({
      id: 'moldaje',
      name: `Tablas pino bruto ${moldBoardHeight}`,
      spec: 'Largo comercial 3,20 m para moldaje perimetral',
      quantity: formatIntCL(moldBoards),
      unit: moldBoards === 1 ? 'tabla' : 'tablas',
      group: 'Moldaje',
    });
    materials.push({
      id: 'estacas',
      name: 'Estacas de madera',
      spec: 'Pino 2"×2" de ~50 cm cada 1,0 m por el contorno',
      quantity: formatIntCL(stakes),
      unit: 'un.',
      group: 'Moldaje',
    });
  }

  const jointsNote =
    length > 3.5 || width > 3.5
      ? `Se recomienda cortar juntas de retracción cada 3 m aprox. (profundidad 1/3 del espesor = ${formatCL(input.thicknessCm / 3, 1)} cm).`
      : 'Por el tamaño compacto, basta una junta de dilatación en todo el contorno con muros existentes.';

  const notes: string[] = [
    `Dosificación calculada con ${input.wastePercent}% de merma incluida sobre un volumen neto de ${formatCL(concreteVolumeNet, 2)} m³.`,
    jointsNote,
  ];

  if (input.bagWeight === 25) {
    notes.push('Cálculo en sacos de 25 kg según Ley del Saco vigente en Chile (Ley 20.949).');
  }

  if (concreteVolume >= 3) {
    notes.push(
      `Como el volumen supera los 3 m³ (${formatCL(concreteVolume, 2)} m³), evalúe pedir hormigón premezclado ${spec.label} en camión mixer.`
    );
  }

  const shovelSand = Math.round(spec.sandM3PerM3 / (spec.cementKgPerM3 / input.bagWeight) * 1000 / 35);
  const shovelGravel = Math.round(spec.gravelM3PerM3 / (spec.cementKgPerM3 / input.bagWeight) * 1000 / 35);

  return {
    title: `Radier ${formatCL(length, 1)} × ${formatCL(width, 1)} m`,
    subtitle: `Espesor ${input.thicknessCm} cm · Hormigón ${spec.label}`,
    norms: ['NCh 170', 'NCh 163', 'NCh 148', 'NCh 218', 'Ley 20.949'],
    summary: [
      {
        label: `Cemento (${input.bagWeight === 25 ? '25 kg' : '42,5 kg'})`,
        value: formatIntCL(cementBags),
        unit: cementBags === 1 ? 'saco' : 'sacos',
        detail: `${formatCL(cementKg, 0)} kg totales`,
      },
      {
        label: 'Volumen hormigón',
        value: formatCL(concreteVolume, 2),
        unit: 'm³',
        detail: `${formatCL(area, 1)} m² totales`,
      },
      {
        label: 'Ripio + Arena',
        value: `${formatCL(gravelM3, 2)} / ${formatCL(sandM3, 2)}`,
        unit: 'm³',
        detail: `Proporción aprox. 1 saco : ${Math.max(1, shovelSand)} latas arena : ${Math.max(1, shovelGravel)} ripio`,
      },
    ],
    materials,
    notes,
    siteTip:
      'Mantenga el hormigón húmedo (curado con agua o polietileno) al menos durante los primeros 7 días para evitar grietas y alcanzar su resistencia final.',
  };
}

// --- TABIQUERÍA (NCh 1198 / NCh 146 / NCh 853 / OGUC) ---
const BOARD_LABELS: Record<TabiqueriaInput['boardType'], { name: string; thickness: string; use: string }> = {
  ST: {
    name: 'Yeso-Cartón ST (Estándar)',
    thickness: '10 mm',
    use: 'Dormitorios, estar y zonas secas',
  },
  RH: {
    name: 'Yeso-Cartón RH (Humedad · verde)',
    thickness: '12,5 mm',
    use: 'Baños, cocinas y logias',
  },
  RF: {
    name: 'Yeso-Cartón RF (Fuego · rosada)',
    thickness: '12,5 mm',
    use: 'Cortafuego, cocinas y deslindes',
  },
};

const INSULATION_SPECS: Record<InsulationType, { name: string; spec: string; rollM2: number }> = {
  none: { name: 'Sin aislación', spec: '', rollM2: 1 },
  mineral50: {
    name: 'Lana mineral 50 mm',
    spec: 'Aislación termo-acústica (NCh 853) · rollo aprox. 12 m²',
    rollM2: 12,
  },
  vidrio50: {
    name: 'Lana de vidrio 50 mm',
    spec: 'Aislación termo-acústica (NCh 853) · rollo aprox. 14,4 m²',
    rollM2: 14.4,
  },
  vidrio80: {
    name: 'Lana de vidrio 80 mm',
    spec: 'Mayor aislación (NCh 853) · rollo aprox. 9,6 m²',
    rollM2: 9.6,
  },
};

export function calculateTabiqueria(input: TabiqueriaInput): CalculationResult {
  const length = Math.max(0, input.length);
  const height = Math.max(0, input.height);
  const spacingM = input.spacingCm / 100;
  const wasteFactor = 1 + Math.max(0, input.wastePercent) / 100;

  const grossArea = length * height;
  // Vanos estándar Chile: puerta 0,80x2,00 m = 1,60 m² | ventana 1,20x1,00 m = 1,20 m²
  const doorArea = input.doors * 0.8 * 2.0;
  const windowArea = input.windows * 1.2 * 1.0;
  const netArea = Math.max(0, grossArea - doorArea - windowArea);

  const isWood = input.system === 'madera';
  const pieceLength = isWood ? 3.2 : 3.0; // Largo comercial típico Chile: pino 3,20 m, Metalcon 3,00 m

  // Soleras / Canales (inferior + superior)
  const trackLinearM = length * 2;
  const tracksCount = Math.ceil((trackLinearM * 1.05) / pieceLength);

  // Pie derechos / Montantes
  const baseStuds = length > 0 ? Math.ceil(length / spacingM) + 1 : 0;
  // Refuerzos por puertas (2 jambas extra) y ventanas (2 jambas extra)
  const openingExtraStuds = input.doors * 2 + input.windows * 2;
  const totalStudsUnits = baseStuds + openingExtraStuds;
  const studsLinearM = totalStudsUnits * height + input.doors * 0.9 + input.windows * 2.6;
  const studsCount = Math.ceil((studsLinearM * 1.05) / pieceLength);

  // Cadenetas / cortafuegos horizontales (1 fila si h <= 2,4 m, 2 filas si h > 2,4 m)
  const noggingRows = height > 2.45 ? 2 : 1;
  const noggingLinearM = length * noggingRows;
  const noggingPieces = Math.ceil((noggingLinearM * 1.08) / pieceLength);

  // Planchas yeso-cartón
  const boardInfo = BOARD_LABELS[input.boardType];
  const boardArea = 1.2 * input.boardLength;
  const totalBoardArea = netArea * input.sides * wasteFactor;
  const boardsCount = Math.ceil(totalBoardArea / boardArea);

  // Aislación
  const insSpec = INSULATION_SPECS[input.insulation];
  const insulationRolls =
    input.insulation === 'none' ? 0 : Math.ceil((netArea * 1.05) / insSpec.rollM2);

  // Fijaciones
  const boardScrews = Math.ceil(netArea * input.sides * (input.spacingCm === 40 ? 18 : 14));
  const frameFasteners = isWood
    ? Math.ceil(totalStudsUnits * 6 + noggingRows * Math.max(1, baseStuds) * 4)
    : Math.ceil(totalStudsUnits * 6 + tracksCount * 8);
  const floorAnchors = Math.ceil((length * 2) / 0.6); // Anclajes en piso y cielo cada 60 cm

  // Terminación juntas (cinta + pasta)
  const tapeM = Math.ceil(netArea * input.sides * 1.7);
  const tapeRolls = Math.max(1, Math.ceil(tapeM / 75)); // rollo 75 m
  const jointCompoundKg = netArea * input.sides * 0.55;
  const jointBuckets = Math.max(1, Math.ceil(jointCompoundKg / 5)); // balde 5 kg

  const materials: MaterialItem[] = [];

  if (isWood) {
    const dim =
      input.woodSection === '2x3'
        ? '2"×3" (41×65 mm cepillado aprox.)'
        : '2"×4" (45×95 mm cepillado aprox.)';
    materials.push(
      {
        id: 'soleras',
        name: `Soleras pino cepillado ${input.woodSection}`,
        spec: `${dim} · largo comercial 3,20 m (NCh 1198)`,
        quantity: formatIntCL(tracksCount),
        unit: tracksCount === 1 ? 'tira' : 'tiras',
        group: 'Estructura de madera',
      },
      {
        id: 'pieder',
        name: `Pie derechos pino cepillado ${input.woodSection}`,
        spec: `${totalStudsUnits} pie derechos c/${input.spacingCm} cm · tiras de 3,20 m`,
        quantity: formatIntCL(studsCount),
        unit: studsCount === 1 ? 'tira' : 'tiras',
        group: 'Estructura de madera',
      },
      {
        id: 'cadenetas',
        name: `Cadenetas / cortafuegos ${input.woodSection}`,
        spec: `${noggingRows} ${noggingRows === 1 ? 'corrida horizontal' : 'corridas horizontales'} · tiras de 3,20 m`,
        quantity: formatIntCL(noggingPieces),
        unit: noggingPieces === 1 ? 'tira' : 'tiras',
        group: 'Estructura de madera',
      }
    );
  } else {
    const cName = input.metalSection === 'C60' ? 'C 60×38×0,5 mm' : 'C 90×38×0,5 mm';
    const uName = input.metalSection === 'C60' ? 'U 61×25×0,5 mm' : 'U 91×25×0,5 mm';
    materials.push(
      {
        id: 'canales',
        name: `Canal Metalcon ${input.metalSection}`,
        spec: `${uName} · inferior y superior · largo 3,00 m`,
        quantity: formatIntCL(tracksCount),
        unit: tracksCount === 1 ? 'tira' : 'tiras',
        group: 'Estructura Metalcon',
      },
      {
        id: 'montantes',
        name: `Montante Metalcon ${input.metalSection}`,
        spec: `${cName} · ${totalStudsUnits} montantes c/${input.spacingCm} cm · largo 3,00 m`,
        quantity: formatIntCL(studsCount),
        unit: studsCount === 1 ? 'tira' : 'tiras',
        group: 'Estructura Metalcon',
      },
      {
        id: 'riostra',
        name: 'Fleje / cadeneta horizontal',
        spec: `Para rigidizar a media altura (${noggingRows} ${noggingRows === 1 ? 'fila' : 'filas'})`,
        quantity: formatCL(noggingLinearM * 1.05, 1),
        unit: 'm lin.',
        group: 'Estructura Metalcon',
      }
    );
  }

  materials.push({
    id: 'planchas',
    name: boardInfo.name,
    spec: `${boardInfo.thickness} · formato 1,20 × ${formatCL(input.boardLength, 2)} m · ${input.sides} ${input.sides === 1 ? 'cara' : 'caras'} (NCh 146)`,
    quantity: formatIntCL(boardsCount),
    unit: boardsCount === 1 ? 'plancha' : 'planchas',
    group: 'Revestimiento',
  });

  if (input.insulation !== 'none') {
    materials.push({
      id: 'lana',
      name: insSpec.name,
      spec: insSpec.spec,
      quantity: formatIntCL(insulationRolls),
      unit: insulationRolls === 1 ? 'rollo' : 'rollos',
      group: 'Aislación',
    });
  }

  materials.push(
    {
      id: 'tornillos-plancha',
      name: isWood
        ? 'Tornillo yeso-cartón punta aguja'
        : 'Tornillo yeso-cartón punta fina',
      spec: isWood
        ? '6×1 5/8" para madera (Volcanita)'
        : '6×1" o 6×1 1/4" fosfatado para Metalcon',
      quantity: formatIntCL(boardScrews),
      unit: 'un.',
      group: 'Fijaciones',
    },
    {
      id: 'fijacion-estructura',
      name: isWood
        ? 'Clavos corrientes 3" o tornillos madera 3"'
        : 'Tornillo cabeza lenteja 8×1/2"',
      spec: isWood
        ? 'Armado de pie derechos, soleras y cadenetas'
        : 'Unión montante con canal Metalcon',
      quantity: formatIntCL(frameFasteners),
      unit: 'un.',
      group: 'Fijaciones',
    },
    {
      id: 'anclajes',
      name: 'Fijaciones a piso y cielo',
      spec: 'Tarugo nylon 8 mm con tornillo o clavo de impacto c/60 cm',
      quantity: formatIntCL(floorAnchors),
      unit: 'un.',
      group: 'Fijaciones',
    }
  );

  if (input.includeFinishing) {
    materials.push(
      {
        id: 'cinta',
        name: 'Cinta de papel microperforada',
        spec: `Rollo de 75 m (estimado ${formatIntCL(tapeM)} m de juntas)`,
        quantity: formatIntCL(tapeRolls),
        unit: tapeRolls === 1 ? 'rollo' : 'rollos',
        group: 'Terminación de juntas',
      },
      {
        id: 'pasta-junta',
        name: 'Pasta junta / Masilla base',
        spec: `Balde de 5 kg (aprox. ${formatCL(jointCompoundKg, 1)} kg necesarios)`,
        quantity: formatIntCL(jointBuckets),
        unit: jointBuckets === 1 ? 'balde' : 'baldes',
        group: 'Terminación de juntas',
      }
    );
  }

  const totalFramePieces = tracksCount + studsCount + (isWood ? noggingPieces : 0);

  return {
    title: `Tabique ${formatCL(length, 1)} × ${formatCL(height, 1)} m`,
    subtitle: `${isWood ? `Madera Pino ${input.woodSection}` : `Metalcon ${input.metalSection}`} · c/${input.spacingCm} cm · ${input.sides} ${input.sides === 1 ? 'cara' : 'caras'}`,
    norms: [isWood ? 'NCh 1198' : 'NCh 204', 'NCh 146', 'NCh 853', 'OGUC'],
    summary: [
      {
        label: 'Planchas Volcanita',
        value: formatIntCL(boardsCount),
        unit: boardsCount === 1 ? 'plancha' : 'planchas',
        detail: `${boardInfo.thickness} ${input.boardType} · 1,20×${formatCL(input.boardLength, 2)} m`,
      },
      {
        label: isWood ? `Tiras pino ${input.woodSection}` : `Perfiles Metalcon`,
        value: formatIntCL(totalFramePieces),
        unit: 'tiras',
        detail: `Largos comerciales de ${formatCL(pieceLength, 2)} m`,
      },
      {
        label: 'Superficie neta',
        value: formatCL(netArea, 1),
        unit: 'm²',
        detail:
          input.doors + input.windows > 0
            ? `Descontados ${input.doors} pta. / ${input.windows} vent.`
            : `${formatCL(netArea * input.sides, 1)} m² totales revestidos`,
      },
    ],
    materials,
    notes: [
      `Se incluye un ${input.wastePercent}% de merma en planchas por cortes y despuntes.`,
      `Vanos descontados estándar: puerta 0,80 × 2,00 m (1,60 m²) y ventana 1,20 × 1,00 m (1,20 m²).`,
      `Modulación de ${input.spacingCm} cm a eje coincide exacto con el ancho estándar de 1,20 m de la plancha.`,
    ],
    siteTip: isWood
      ? 'Use madera seca e impregnada (IPV) en solera inferior si apoya sobre radier, y coloque una banda de polietileno o fieltro bajo ella para evitar humedad.'
      : 'Deje 1 cm de luz entre la plancha de yeso-cartón y el suelo terminado para evitar que absorba humedad por capilaridad al trapear.',
  };
}

// --- PINTURA (NCh 1007 / Estándares comerciales Chile: Galón = 3,785 L) ---
const PAINT_SPECS: Record<
  PaintType,
  { name: string; yieldM2PerGal: number; use: string; thinner: string }
> = {
  latex: {
    name: 'Látex Interior',
    yieldM2PerGal: 35,
    use: 'Muros secos interiores y cielos',
    thinner: 'Agua potable limpia (máx. 10%)',
  },
  esmalte_agua: {
    name: 'Esmalte al Agua',
    yieldM2PerGal: 32,
    use: 'Baños, cocinas, pasillos lavables',
    thinner: 'Agua potable limpia (máx. 10%)',
  },
  esmalte_sintetico: {
    name: 'Esmalte Sintético / Óleo',
    yieldM2PerGal: 38,
    use: 'Puertas, marcos, rejas, zonas húmedas',
    thinner: 'Aguarrás mineral',
  },
  fachada: {
    name: 'Pintura Fachada / Exterior',
    yieldM2PerGal: 28,
    use: 'Muros exteriores expuestos a lluvia y sol',
    thinner: 'Agua potable limpia (según fabricante)',
  },
};

const CONDITION_FACTORS: Record<SurfaceCondition, { label: string; factor: number; desc: string }> = {
  lisa: {
    label: 'Lisa ya pintada',
    factor: 1.0,
    desc: 'Consumo normal (buen estado)',
  },
  nueva: {
    label: 'Nueva / yeso-cartón o estuco',
    factor: 1.25,
    desc: 'Absorbe más · se recomienda sellador',
  },
  aspera: {
    label: 'Áspera / grano o ladrillo',
    factor: 1.45,
    desc: 'Mayor consumo por textura y porosidad',
  },
};

export function getPaintSpec(paintType: PaintType) {
  return PAINT_SPECS[paintType];
}

export function getConditionSpec(condition: SurfaceCondition) {
  return CONDITION_FACTORS[condition];
}

export function calculatePintura(input: PinturaInput): CalculationResult {
  const height = Math.max(0, input.height);
  const wasteFactor = 1 + Math.max(0, input.wastePercent) / 100;

  let wallPerimeter = 0;
  let ceilingArea = 0;

  if (input.mode === 'room') {
    const l = Math.max(0, input.roomLength);
    const w = Math.max(0, input.roomWidth);
    wallPerimeter = 2 * (l + w);
    ceilingArea = input.includeCeiling ? l * w : 0;
  } else {
    wallPerimeter = Math.max(0, input.linearLength);
    ceilingArea = 0;
  }

  const grossWallArea = wallPerimeter * height;
  const doorArea = input.doors * 0.8 * 2.0;
  const windowArea = input.windows * 1.2 * 1.0;
  const netWallArea = Math.max(0, grossWallArea - doorArea - windowArea);
  const totalNetArea = netWallArea + ceilingArea;

  const paintSpec = PAINT_SPECS[input.paintType];
  const condSpec = CONDITION_FACTORS[input.condition];

  // Rendimiento efectivo ajustado por textura/absorción de la superficie
  const effectiveYield = paintSpec.yieldM2PerGal / condSpec.factor;
  const areaToPaint = totalNetArea * input.coats;
  const gallonsExact = (areaToPaint / effectiveYield) * wasteFactor;
  const litersTotal = gallonsExact * 3.785;

  // Mejor combinación comercial en Chile (tineta 4 gal + galones sueltos)
  const gallonsInt = Math.ceil(gallonsExact);
  const tinetas4 = Math.floor(gallonsInt / 4);
  const galSueltos = gallonsInt % 4;
  const commercialCombo =
    tinetas4 > 0
      ? `${tinetas4} ${tinetas4 === 1 ? 'tineta' : 'tinetas'} (4 gal)${galSueltos > 0 ? ` + ${galSueltos} gal` : ''}`
      : `${gallonsInt} ${gallonsInt === 1 ? 'galón' : 'galones'}`;

  // Sellador / imprimante (1 mano, ~40 m²/galón)
  const primerGallons = input.includePrimer
    ? Math.ceil(((totalNetArea * wasteFactor) / 40))
    : 0;

  // Insumos complementarios
  const maskingM = wallPerimeter * 2 + input.doors * 5 + input.windows * 4.4;
  const tapeRolls = Math.max(1, Math.ceil(maskingM / 40)); // rollo 40 m
  const sandpaperSheets = Math.max(2, Math.ceil(totalNetArea / 10));
  const dropCloths =
    input.mode === 'room'
      ? Math.max(1, Math.ceil((input.roomLength * input.roomWidth) / 14))
      : Math.max(1, Math.ceil(wallPerimeter / 12));

  const materials: MaterialItem[] = [
    {
      id: 'pintura',
      name: paintSpec.name,
      spec: `${input.coats} ${input.coats === 1 ? 'mano' : 'manos'} · rend. aprox. ${formatCL(effectiveYield, 1)} m²/gal (${condSpec.label})`,
      quantity: formatIntCL(gallonsInt),
      unit: gallonsInt === 1 ? 'galón (3,785 L)' : 'galones (3,785 L c/u)',
      group: 'Pintura principal',
    },
  ];

  if (tinetas4 > 0) {
    materials.push({
      id: 'combinacion',
      name: 'Formato de compra sugerido',
      spec: 'Equivalente económico en tineta de obra de 4 galones',
      quantity: commercialCombo,
      unit: 'envases',
      group: 'Pintura principal',
    });
  }

  if (input.includePrimer && primerGallons > 0) {
    materials.push({
      id: 'sellador',
      name: 'Sellador / Imprimante fijador',
      spec: '1 mano previa · rinde aprox. 40 m²/gal (empareja absorción)',
      quantity: formatIntCL(primerGallons),
      unit: primerGallons === 1 ? 'galón' : 'galones',
      group: 'Preparación de superficie',
    });
  }

  if (input.includeSupplies) {
    materials.push(
      {
        id: 'cinta-masking',
        name: 'Cinta de enmascarar (masking)',
        spec: `24 mm × 40 m (estimado ${formatIntCL(maskingM)} m en bordes y marcos)`,
        quantity: formatIntCL(tapeRolls),
        unit: tapeRolls === 1 ? 'rollo' : 'rollos',
        group: 'Insumos y herramientas',
      },
      {
        id: 'lija',
        name: 'Pliegos de lija grano 120–180',
        spec: 'Para matar brillo y emparejar antes de pintar',
        quantity: formatIntCL(sandpaperSheets),
        unit: 'pliegos',
        group: 'Insumos y herramientas',
      },
      {
        id: 'plastico',
        name: 'Plástico protector para piso',
        spec: 'Cubrepiso liviano para evitar salpicaduras',
        quantity: formatIntCL(dropCloths),
        unit: dropCloths === 1 ? 'rollo/paño' : 'rollos/paños',
        group: 'Insumos y herramientas',
      },
      {
        id: 'rodillo',
        name: 'Rodillo antigoteo 18 o 23 cm + brocha 2"',
        spec: 'Set básico para muros y recortes en esquinas',
        quantity: '1',
        unit: 'set',
        group: 'Insumos y herramientas',
      }
    );
  }

  return {
    title:
      input.mode === 'room'
        ? `Ambiente ${formatCL(input.roomLength, 1)} × ${formatCL(input.roomWidth, 1)} m`
        : `Muros ${formatCL(input.linearLength, 1)} × ${formatCL(height, 1)} m`,
    subtitle: `${paintSpec.name} · ${input.coats} ${input.coats === 1 ? 'mano' : 'manos'}${ceilingArea > 0 ? ' + cielo' : ''}`,
    norms: ['NCh 1007', 'Galón 3,785 L', 'Tineta 4 gal'],
    summary: [
      {
        label: 'Pintura necesaria',
        value: formatIntCL(gallonsInt),
        unit: gallonsInt === 1 ? 'galón' : 'galones',
        detail: `${formatCL(litersTotal, 1)} litros aprox.`,
      },
      {
        label: 'Área neta a pintar',
        value: formatCL(totalNetArea, 1),
        unit: 'm²',
        detail: ceilingArea > 0 ? `Muros ${formatCL(netWallArea, 1)} + cielo ${formatCL(ceilingArea, 1)} m²` : `Descontados vanos`,
      },
      {
        label: 'Compra sugerida',
        value: tinetas4 > 0 ? `${tinetas4}T${galSueltos > 0 ? ` + ${galSueltos}G` : ''}` : `${gallonsInt}G`,
        unit: tinetas4 > 0 ? 'tineta/gal' : 'galones',
        detail: commercialCombo,
      },
    ],
    materials,
    notes: [
      `Rendimiento estimado: ${formatCL(effectiveYield, 1)} m² por galón en cada mano (incluye ${input.wastePercent}% de merma).`,
      `Dilución de referencia: ${paintSpec.thinner}.`,
      `Envase estándar Chile: 1 galón = 3,785 L · 1 tineta = 4 galones (15,14 L).`,
    ],
    siteTip:
      'Revuelva muy bien la pintura desde el fondo antes de usar y respete el tiempo de secado entre manos (2 a 4 horas en pinturas al agua) para lograr un acabado parejo.',
  };
}

// Plain-text formatter optimized for sharing via WhatsApp to hardware stores
export function formatResultForWhatsApp(result: CalculationResult): string {
  const lines: string[] = [
    `*LISTA DE MATERIALES — MANOSANTA*`,
    `${result.title} (${result.subtitle})`,
    `Normas de referencia: ${result.norms.join(' · ')}`,
    ``,
  ];

  let currentGroup = '';
  for (const item of result.materials) {
    if (item.group !== currentGroup) {
      currentGroup = item.group;
      lines.push(`*${currentGroup}:*`);
    }
    lines.push(`- ${item.name}: ${item.quantity} ${item.unit}`);
  }

  lines.push('');
  lines.push(`_Consejo: ${result.siteTip}_`);
  return lines.join('\n');
}
