import { evaluateMacroExpression, updateMacroVariablesFromLine } from '../shared/macroExpression';

export interface Point3D {
    x: number;
    y: number;
    z: number;
}

//3次元座標を保持する型
export type Offset3D = { x: number; y: number; z: number };

//3次元座標のオフセットを保持する型
export interface ParseGCodeOptions {
    toolChangeCodes?: string[];

    //"第一原点"として扱う座標系（未指定時は G54）。
    // 例: "G54", "G55", "G54.1 P1"
    firstOriginCoordinateSystem?: string;

    //選択範囲より前から引き継いだ初期座標系オフセット
    initialOffsets?: Map<string, Offset3D>;

    //選択範囲より前から引き継いだ初期マクロ変数
    initialMacroVariables?: Map<number, number>;

    //選択範囲より前から引き継いだ初期座標系名（例: "G54"）
    initialCoordinateSystem?: string;
}

export interface GCodeStep {
    linePoints: Point3D[];
    markerPoints: Point3D[];
    ncCoords: Point3D[];
    sourceLine: number;
    motionMode: string;
    compensationMode?: string; // 'G41' | 'G42' | 'G40'
    dCode?: string;            // 使用されているD補正（例: 'D45'）
}

export interface ParsedGCodeResult {
    steps: GCodeStep[];
    /**
     * 3D描画座標系での開始位置。
     * viewerHtml 側でセグメントの始点として利用する。
     */
    initialRenderPoint: Point3D;
    /**
     * NC座標系（XY=平面, Z=高さ）の開始位置。
     */
    initialNcCoord: Point3D;
    minX: number;
    maxX: number;
    minY: number;
    maxY: number;
    minZ: number;
    maxZ: number;
    dValues: string[];
}

function generateArcPoints(
    xs: number, ys: number, zs: number,
    xe: number, ye: number, ze: number,
    r: number | null, i: number | null, j: number | null,
    isClockwise: boolean
) {
    let xc: number, yc: number, radius: number;

    if (i !== null || j !== null) {
        const iv = i !== null ? i : 0;
        const jv = j !== null ? j : 0;
        xc = xs + iv;
        yc = ys + jv;
        radius = Math.sqrt(iv * iv + jv * jv);
    } else if (r !== null) {
        radius = Math.abs(r);
        const dx = xe - xs;
        const dy = ye - ys;
        const d = Math.sqrt(dx * dx + dy * dy);

        if (d === 0) return null;
        if (radius < d / 2) radius = d / 2;

        const mx = (xs + xe) / 2;
        const my = (ys + ye) / 2;
        const h = Math.sqrt(Math.max(0, radius * radius - (d / 2) * (d / 2)));

        const udx = dx / d;
        const udy = dy / d;

        let nx = isClockwise ? udy : -udy;
        let ny = isClockwise ? -udx : udx;

        const rSign = r < 0 ? -1 : 1;
        xc = mx + nx * h * rSign;
        yc = my + ny * h * rSign;
    } else {
        const dx = xe - xs;
        const dy = ye - ys;
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d === 0) return null;

        radius = d * 0.75;
        const mx = (xs + xe) / 2;
        const my = (ys + ye) / 2;
        const h = Math.sqrt(Math.max(0, radius * radius - (d / 2) * (d / 2)));
        const udx = dx / d;
        const udy = dy / d;
        let nx = isClockwise ? udy : -udy;
        let ny = isClockwise ? -udx : udx;
        xc = mx + nx * h;
        yc = my + ny * h;
    }

    const startAngle = Math.atan2(ys - yc, xs - xc);
    const endAngle = Math.atan2(ye - yc, xe - xc);

    let angleSpan = endAngle - startAngle;
    if (isClockwise) {
        while (angleSpan >= 0) angleSpan -= 2 * Math.PI;
        if (Math.abs(angleSpan) < 1e-5 && (xs !== xe || ys !== ye)) {
            angleSpan = -2 * Math.PI;
        }
    } else {
        while (angleSpan <= 0) angleSpan += 2 * Math.PI;
        if (Math.abs(angleSpan) < 1e-5 && (xs !== xe || ys !== ye)) {
            angleSpan = 2 * Math.PI;
        }
    }

    const markerSteps = Math.max(1, Math.ceil(Math.abs(angleSpan) / (Math.PI / 2)));
    const lineSteps = Math.max(1, Math.ceil(Math.abs(angleSpan) / (Math.PI / 36)));
    const arcLinePoints: Point3D[] = [];
    const arcPoints: Point3D[] = [];
    const arcCoords: Point3D[] = [];

    for (let step = 1; step <= lineSteps; step++) {
        const t = step / lineSteps;
        const angle = startAngle + angleSpan * t;
        const x = xc + radius * Math.cos(angle);
        const y = yc + radius * Math.sin(angle);
        const z = zs + (ze - zs) * t;
        arcLinePoints.push({ x, y: z, z: -y });
    }

    for (let step = 1; step <= markerSteps; step++) {
        const t = step / markerSteps;
        const angle = startAngle + angleSpan * t;
        const x = xc + radius * Math.cos(angle);
        const y = yc + radius * Math.sin(angle);
        const z = zs + (ze - zs) * t;
        arcCoords.push({ x, y, z });
        arcPoints.push({ x, y: z, z: -y });
    }

    return { linePoints: arcLinePoints, points: arcPoints, coords: arcCoords };
}

function normalizeNcCode(value: string): string {
    return String(value).toUpperCase().replace(/\s+/g, '');
}

function escapeRegExp(text: string): string {
    return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function buildNcCodeSequenceRegex(code: string): RegExp | null {
    const normalized = normalizeNcCode(code);
    const parts = normalized.match(/[A-Z]+[0-9.+-]+/g);
    if (!parts || parts.length === 0) {
        return null;
    }

    const patternParts = parts.map(part => {
        const match = part.match(/^([A-Z]+)([0-9.+-]+)$/);
        if (!match) {
            return escapeRegExp(part);
        }

        const [, letters, digits] = match;
        return `${escapeRegExp(letters)}\\s*${escapeRegExp(digits)}`;
    });

    const pattern = `(?:^|[^A-Z0-9])(${patternParts.join('\\s*')})(?=[^0-9.+-]|$)`;
    return new RegExp(pattern, 'i');
}

function resolveMacroNumber(token: string, macroVariables: Map<number, number>): number | undefined {
    const trimmed = token.trim();
    if (trimmed.startsWith('#')) {
        const key = Number(trimmed.slice(1));
        const value = macroVariables.get(key);
        if (value === undefined) {
            return undefined;
        }
        const num = parseFloat(String(value));
        return Number.isFinite(num) ? num : undefined;
    }
    const num = parseFloat(trimmed);
    return Number.isFinite(num) ? num : undefined;
}


export function resolveAxisExpression(token: string, macroVariables: Map<number, number>): number | undefined {
    const trimmed = token.trim();

    if (trimmed.startsWith('[') && trimmed.endsWith(']')) {
        const expression = trimmed.slice(1, -1);
        const variables = new Map(macroVariables);
        const varMatches = expression.matchAll(/#(\d+)/g);
        for (const match of varMatches) {
            const key = Number(match[1]);
            if (!variables.has(key)) {
                variables.set(key, 0);
            }
        }
        return evaluateMacroExpression(expression, variables) ?? 0;
    }

    const resolved = resolveMacroNumber(trimmed, macroVariables);
    if (resolved === undefined && trimmed.startsWith('#')) {
        return 0;
    }
    return resolved;
}

export function parseCoordinateSystemKey(line: string, macroVariables: Map<number, number>): string | undefined {
    const gStandard = line.match(/(?:^|[^A-Z])G(5[4-9])(?:\.0)?(?=[A-Z\s]|$)/i);
    if (gStandard) {
        return `G${gStandard[1]}`;
    }

    const g541 = line.match(/(?:^|[^A-Z])G54\.1(?=[A-Z\s]|$)/i);
    if (g541) {
        const p = line.match(/P\s*([+-]?(?:\d+(?:\.\d+)?)|#\d+)/i);
        const pVal = p ? resolveMacroNumber(p[1], macroVariables) : undefined;
        const pInt = pVal !== undefined ? Math.trunc(pVal) : undefined;
        if (pInt !== undefined && pInt > 0) {
            return `G54.1 P${pInt}`;
        }
        return 'G54.1';
    }

    return undefined;
}

export function parseG10CoordinateOffsetKey(line: string, macroVariables: Map<number, number>): string | undefined {
    const isG10 = /(?:^|[^A-Z])G10(?:\.0)?(?=[A-Z\s]|$)/i.test(line);
    if (!isG10) {
        return undefined;
    }

    const lMatch = line.match(/L\s*([+-]?(?:\d+(?:\.\d+)?)|#\d+)/i);
    const pMatch = line.match(/P\s*([+-]?(?:\d+(?:\.\d+)?)|#\d+)/i);

    const lVal = lMatch ? resolveMacroNumber(lMatch[1], macroVariables) : undefined;
    const pVal = pMatch ? resolveMacroNumber(pMatch[1], macroVariables) : undefined;
    const pInt = pVal !== undefined ? Math.trunc(pVal) : undefined;
    if (pInt === undefined || pInt <= 0) {
        return undefined;
    }

    if (lVal !== undefined && Math.abs(lVal - 2) < 1e-9) {
        if (pInt >= 1 && pInt <= 6) {
            return `G${53 + pInt}`; // P1..6 => G54..G59
        }
        return `G54.1 P${pInt}`;
    }

    if (lVal !== undefined && Math.abs(lVal - 20) < 1e-9) {
        return `G54.1 P${pInt}`;
    }

    return undefined;
}

function toRenderPoint(nc: Point3D): Point3D {
    return { x: nc.x, y: nc.z, z: -nc.y };
}

export function parseGCode(rawGCode: string, options: ParseGCodeOptions = {}): ParsedGCodeResult {
    const toolChangeCodes = Array.isArray(options.toolChangeCodes) && options.toolChangeCodes.length > 0
        ? options.toolChangeCodes
        : ['M06', 'M6'];
    const firstOriginCoordinateSystem = (options.firstOriginCoordinateSystem ?? 'G54').trim();

    const toolChangeRegexes = toolChangeCodes
        .map((code) => buildNcCodeSequenceRegex(code))
        .filter((rx): rx is RegExp => Boolean(rx));

    const lines = rawGCode
        .replace(/\([^)]*\)/g, (comment) => comment.replace(/[^\r\n]/g, ''))
        .replace(/;[^\r\n]*/g, '')
        .split(/\r?\n/)
        .flatMap((line, sourceLine) => line
            .split(/\s{2,}|(?=G\d+(?:\.\d+)?(?=[A-Z\s]|$))/i)
            .filter((text) => text.trim().length > 0)
            .map((text) => ({ text, sourceLine })));

    const steps: GCodeStep[] = [];
    const dValuesSet = new Set<string>();

    const macroVariables = new Map<number, number>(options.initialMacroVariables ?? []);

    // O番ごとに座標系オフセットを保持する（同じOが再登場したら復元）
    const offsetsByO = new Map<string, Map<string, Offset3D>>();
    let activeO = '__default__';
    let activeOffsets: Map<string, Offset3D> = offsetsByO.get(activeO) ?? new Map<string, Offset3D>();
    if (options.initialOffsets) {
        options.initialOffsets.forEach((val, key) => activeOffsets.set(key, { ...val }));
    }
    if (!offsetsByO.has(activeO)) {
        offsetsByO.set(activeO, activeOffsets);
    }

    // 現在有効な座標系（G54..G59 / G54.1 Pn）
    let activeCoordinateSystem = options.initialCoordinateSystem ?? 'G54';
    // ビュワーの基準座標系（= 起動時点での座標系）
    let baseCoordinateSystem: string | undefined = options.initialCoordinateSystem ?? undefined;

    const getOffset = (key: string): Offset3D => {
        const existing = activeOffsets.get(key);
        if (!existing) {
            return { x: 0, y: 0, z: 0 };
        }
        return {
            x: existing.x ?? 0,
            y: existing.y ?? 0,
            z: existing.z ?? 0
        };
    };

    const getFirstOrigin = (coordKey: string): Point3D => {
        const off = getOffset(coordKey);
        return {
            x: -off.x,
            y: -off.y,
            z: -off.z
        };
    };

    const computeBaseFromWork = (work: Point3D, coordSystemKey: string): Point3D => {
        const offActive = getOffset(coordSystemKey);
        const offBase = getOffset(baseCoordinateSystem ?? coordSystemKey);
        return {
            x: work.x + (offActive.x - offBase.x),
            y: work.y + (offActive.y - offBase.y),
            z: work.z + (offActive.z - offBase.z)
        };
    };

    // base座標系での現在位置（= 描画に使う座標）
    let currentNcCoord: Point3D = { x: 0, y: 0, z: 0 };
    // activeCoordinateSystem 座標系での現在位置（G91/省略軸の解決に使う）
    let currentWorkCoord: Point3D = { x: 0, y: 0, z: 0 };
    let motionMode = 'G01';
    let coordMode = 'G90';
    let returnMode = 'G98';

    let compensationMode = 'G40';
    let currentDCode: string | undefined = undefined;

    let cycleZ: number | null = null;
    let cycleR: number | null = null;
    let cycleQ: number | null = null;
    let initialZ = 0;

    let minX = Infinity, maxX = -Infinity;
    let minY = Infinity, maxY = -Infinity;
    let minZ = Infinity, maxZ = -Infinity;

    let hasInitialStep = false;
    let initialNcCoord: Point3D = { x: 0, y: 0, z: 0 };
    let initialRenderPoint: Point3D = { x: 0, y: 0, z: 0 };

    const ensureInitialStep = (sourceLine: number) => {
        if (hasInitialStep) return;
        if (!baseCoordinateSystem) {
            baseCoordinateSystem = activeCoordinateSystem;
        }
        const firstOriginInBase = getFirstOrigin(baseCoordinateSystem);
        currentNcCoord = { ...firstOriginInBase };
        initialNcCoord = { ...currentNcCoord };
        initialRenderPoint = toRenderPoint(initialNcCoord);

        const offActive = getOffset(activeCoordinateSystem);
        const offBase = getOffset(baseCoordinateSystem);
        currentWorkCoord = {
            x: currentNcCoord.x - (offActive.x - offBase.x),
            y: currentNcCoord.y - (offActive.y - offBase.y),
            z: currentNcCoord.z - (offActive.z - offBase.z)
        };

        minX = Math.min(minX, initialRenderPoint.x); maxX = Math.max(maxX, initialRenderPoint.x);
        minY = Math.min(minY, initialRenderPoint.y); maxY = Math.max(maxY, initialRenderPoint.y);
        minZ = Math.min(minZ, initialRenderPoint.z); maxZ = Math.max(maxZ, initialRenderPoint.z);

        steps.push({
            linePoints: [],
            markerPoints: [initialRenderPoint],
            ncCoords: [{ ...initialNcCoord }],
            sourceLine,
            motionMode: 'G00'
        });

        hasInitialStep = true;
    };

    lines.forEach(({ text: line, sourceLine }) => {
        // O番号が登場したら、そのO用の座標系オフセットを復元
        const oMatch = line.match(/(?:^|[^A-Z])O(\d{3,5})(?=[^0-9]|$)/i);
        if (oMatch) {
            activeO = `O${oMatch[1]}`;
            let map = offsetsByO.get(activeO);
            if (!map) {
                map = new Map<string, Offset3D>();
                offsetsByO.set(activeO, map);
            }
            activeOffsets = map;
        }
        updateMacroVariablesFromLine(line, macroVariables);
        // 座標系の選択（G54..G59 / G54.1 Pn）
        const maybeCoordSystem = parseCoordinateSystemKey(line, macroVariables);
        if (maybeCoordSystem) {
            activeCoordinateSystem = maybeCoordSystem;
            // 起動時点（最初に座標系が判明した時点）を基準とする
            if (!baseCoordinateSystem) {
                baseCoordinateSystem = activeCoordinateSystem;
            }

            // 座標系切り替えは位置変化ではないため、同一機械位置を保つよう work系の表示座標を更新
            // work = base - offActive + offBase
            const offActive = getOffset(activeCoordinateSystem);
            const offBase = getOffset(baseCoordinateSystem);
            currentWorkCoord = {
                x: currentNcCoord.x - (offActive.x - offBase.x),
                y: currentNcCoord.y - (offActive.y - offBase.y),
                z: currentNcCoord.z - (offActive.z - offBase.z)
            };
        }

        // G10 による座標系オフセット定義
        const offsetKey = parseG10CoordinateOffsetKey(line, macroVariables);
        if (offsetKey) {
            const existing = activeOffsets.get(offsetKey) ?? { x: 0, y: 0, z: 0 };
            const xMatch = line.match(/X\s*(\[[^\]]+\]|[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[Ee][+-]?\d+)?|#\d+)/i);
            const yMatch = line.match(/Y\s*(\[[^\]]+\]|[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[Ee][+-]?\d+)?|#\d+)/i);
            const zMatch = line.match(/Z\s*(\[[^\]]+\]|[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[Ee][+-]?\d+)?|#\d+)/i);
            const xVal = xMatch ? resolveAxisExpression(xMatch[1], macroVariables) : undefined;
            const yVal = yMatch ? resolveAxisExpression(yMatch[1], macroVariables) : undefined;
            const zVal = zMatch ? resolveAxisExpression(zMatch[1], macroVariables) : undefined;
            activeOffsets.set(offsetKey, {
                x: xVal !== undefined ? xVal : existing.x,
                y: yVal !== undefined ? yVal : existing.y,
                z: zVal !== undefined ? zVal : existing.z
            });

            if (!baseCoordinateSystem) {
                baseCoordinateSystem = activeCoordinateSystem;
            }
        }

        // toolChangeCodes の行では第一原点へ戻す（描画上の初期位置も同じ扱い）
        // 基準座標系は「起動時点での座標系」として一度だけ確定
        if (!baseCoordinateSystem) {
            baseCoordinateSystem = activeCoordinateSystem;
        }

        const isToolChange = toolChangeRegexes.some((rx) => rx.test(line));
        if (isToolChange) {
            if (!hasInitialStep) {
                ensureInitialStep(sourceLine);
            } else {
                const baseKey = baseCoordinateSystem ?? activeCoordinateSystem;
                const firstOriginInBase = getFirstOrigin(baseKey);
                const dx = currentNcCoord.x - firstOriginInBase.x;
                const dy = currentNcCoord.y - firstOriginInBase.y;
                const dz = currentNcCoord.z - firstOriginInBase.z;
                const epsilon = 1e-9;
                if (Math.abs(dx) > epsilon || Math.abs(dy) > epsilon || Math.abs(dz) > epsilon) {
                    const startRender = toRenderPoint(currentNcCoord);
                    const endRender = toRenderPoint(firstOriginInBase);

                    steps.push({
                        linePoints: [endRender],
                        markerPoints: [endRender],
                        ncCoords: [{ ...firstOriginInBase }],
                        sourceLine,
                        motionMode: 'G00'
                    });

                    minX = Math.min(minX, startRender.x, endRender.x);
                    maxX = Math.max(maxX, startRender.x, endRender.x);
                    minY = Math.min(minY, startRender.y, endRender.y);
                    maxY = Math.max(maxY, startRender.y, endRender.y);
                    minZ = Math.min(minZ, startRender.z, endRender.z);
                    maxZ = Math.max(maxZ, startRender.z, endRender.z);

                    currentNcCoord = { ...firstOriginInBase };
                    const offActive = getOffset(activeCoordinateSystem);
                    const offBase = getOffset(baseKey);
                    currentWorkCoord = {
                        x: currentNcCoord.x - (offActive.x - offBase.x),
                        y: currentNcCoord.y - (offActive.y - offBase.y),
                        z: currentNcCoord.z - (offActive.z - offBase.z)
                    };
                }
            }
        }
        if (isToolChange) {
            return;
        }

        const dMatches = line.match(/D\s*(#?\d+)/gi);
        if (dMatches) {
            dMatches.forEach((dm) => {
                let cleanD = dm.replace(/\s+/g, '').toUpperCase();

                const varMatch = cleanD.match(/D#(\d+)/);
                if (varMatch) {
                    const resolvedVal = macroVariables.get(Number(varMatch[1]));
                    if (resolvedVal !== undefined) {
                        cleanD = 'D' + Math.trunc(resolvedVal).toString();
                    }
                }

                dValuesSet.add(cleanD);
                currentDCode = cleanD;
            });
        }

        if (/G41(?=[A-Z\s]|$)/i.test(line)) compensationMode = 'G41';
        if (/G42(?=[A-Z\s]|$)/i.test(line)) compensationMode = 'G42';
        if (/G40(?=[A-Z\s]|$)/i.test(line)) {
            compensationMode = 'G40';
            currentDCode = undefined;
        }

        // G04（ドウェル）行ではX/Pは停止時間であり、座標移動ではないのでスキップ
        const isDwellLine = /(?:^|[^A-Z])G0?4(?![0-9.])/i.test(line);
        if (isDwellLine) {
            return;
        }

        if (/G0?0(?=[A-Z\s]|$)/i.test(line)) motionMode = 'G00';
        if (/G0?1(?=[A-Z\s]|$)/i.test(line)) motionMode = 'G01';
        if (/G0?2(?=[A-Z\s]|$)/i.test(line)) motionMode = 'G02';
        if (/G0?3(?=[A-Z\s]|$)/i.test(line)) motionMode = 'G03';
        if (/G80(?=[A-Z\s]|$)/i.test(line)) motionMode = 'G80';
        if (/G98(?=[A-Z\s]|$)/i.test(line)) returnMode = 'G98';
        if (/G99(?=[A-Z\s]|$)/i.test(line)) returnMode = 'G99';

        const cycleMatch = line.match(/(G8[1-9]|G7[346])/i);
        if (cycleMatch) {
            motionMode = cycleMatch[1].toUpperCase();
            initialZ = currentNcCoord.z;
        }

        if (/G90(?=[A-Z\s]|$)/i.test(line)) coordMode = 'G90';
        if (/G91(?=[A-Z\s]|$)/i.test(line)) coordMode = 'G91';

        const xMatch = line.match(/X([\d.-]+)/i);
        const yMatch = line.match(/Y([\d.-]+)/i);
        const zMatch = line.match(/Z([\d.-]+)/i);
        const rMatch = line.match(/R([\d.-]+)/i);
        const iMatch = line.match(/I([\d.-]+)/i);
        const jMatch = line.match(/J([\\d.-]+)/i);
        const qMatchOuter = line.match(/Q([\d.-]+)/i);
        if (qMatchOuter) {
            cycleQ = Math.abs(parseFloat(qMatchOuter[1]));
        }

        if (zMatch) {
            const rawZ = parseFloat(zMatch[1]);
            cycleZ = coordMode === 'G91' ? currentWorkCoord.z + rawZ : rawZ;
        }
        if (rMatch) {
            const rawR = parseFloat(rMatch[1]);
            cycleR = coordMode === 'G91' ? currentWorkCoord.z + rawR : rawR;
        }

        const isArcMotion = motionMode === 'G02' || motionMode === 'G03';
        if (xMatch || yMatch || zMatch || (isArcMotion && (iMatch || jMatch))) {
            ensureInitialStep(sourceLine);

            const rawX = xMatch ? parseFloat(xMatch[1]) : null;
            const rawY = yMatch ? parseFloat(yMatch[1]) : null;
            const rawZ = zMatch ? parseFloat(zMatch[1]) : null;

            const workX = rawX !== null
                ? (coordMode === 'G91' ? currentWorkCoord.x + rawX : rawX)
                : currentWorkCoord.x;
            const workY = rawY !== null
                ? (coordMode === 'G91' ? currentWorkCoord.y + rawY : rawY)
                : currentWorkCoord.y;
            const workZ = rawZ !== null
                ? (coordMode === 'G91' ? currentWorkCoord.z + rawZ : rawZ)
                : (cycleZ !== null ? cycleZ : currentWorkCoord.z);

            const work = { x: workX, y: workY, z: workZ };
            const base = computeBaseFromWork(work, activeCoordinateSystem);
            const x = base.x;
            const y = base.y;
            const z = base.z;

            const r = rMatch ? parseFloat(rMatch[1]) : null;
            const i = iMatch ? parseFloat(iMatch[1]) : null;
            const j = jMatch ? parseFloat(jMatch[1]) : null;

            const stepLinePoints: Point3D[] = [];
            const stepMarkerPoints: Point3D[] = [];
            const stepNcCoords: Point3D[] = [];

            const addPt = (px: number, py: number, pz: number, origX: number, origY: number, origZ: number) => {
                const nc = { x: origX, y: origY, z: origZ };
                const pt = { x: px, y: pz, z: -py };
                stepLinePoints.push(pt);
                stepMarkerPoints.push(pt);
                stepNcCoords.push(nc);
                minX = Math.min(minX, pt.x); maxX = Math.max(maxX, pt.x);
                minY = Math.min(minY, pt.y); maxY = Math.max(maxY, pt.y);
                minZ = Math.min(minZ, pt.z); maxZ = Math.max(maxZ, pt.z);
            };

            const isCannedCycle = /^G(7[346]|8[1-9])$/.test(motionMode);
            let emittedSteps = false;

            if (isCannedCycle && cycleZ !== null) {
                const baseKey = baseCoordinateSystem ?? activeCoordinateSystem;
                const offActive = getOffset(activeCoordinateSystem);
                const offBase = getOffset(baseKey);
                const zShift = offActive.z - offBase.z;
                const cycleZBase = cycleZ + zShift;
                const rValBase = cycleR !== null ? cycleR + zShift : currentNcCoord.z;
                const escapeZBase = (returnMode === 'G99') ? rValBase : initialZ;

                const qMatch = line.match(/Q([\\d.-]+)/i);
                const qVal = qMatch ? Math.abs(parseFloat(qMatch[1])) : cycleQ;
                const isPeck = (motionMode === 'G83' || motionMode === 'G73') && qVal !== null && qVal > 0;

                const makeStep = (stepMotionMode: string) => {
                    const sLinePoints: Point3D[] = [];
                    const sMarkerPoints: Point3D[] = [];
                    const sNcCoords: Point3D[] = [];

                    const add = (px: number, py: number, pz: number) => {
                        const pt = { x: px, y: pz, z: -py };
                        sLinePoints.push(pt);
                        sMarkerPoints.push(pt);
                        sNcCoords.push({ x: px, y: py, z: pz });
                        minX = Math.min(minX, pt.x); maxX = Math.max(maxX, pt.x);
                        minY = Math.min(minY, pt.y); maxY = Math.max(maxY, pt.y);
                        minZ = Math.min(minZ, pt.z); maxZ = Math.max(maxZ, pt.z);
                    };

                    return { stepMotionMode, add, linePoints: sLinePoints, markerPoints: sMarkerPoints, ncCoords: sNcCoords };
                };

                const pushStep = (s: { stepMotionMode: string; linePoints: Point3D[]; markerPoints: Point3D[]; ncCoords: Point3D[]; }) => {
                    if (s.linePoints.length === 0) return;
                    steps.push({
                        linePoints: s.linePoints,
                        markerPoints: s.markerPoints,
                        ncCoords: s.ncCoords,
                        sourceLine,
                        motionMode: s.stepMotionMode,
                        compensationMode: compensationMode !== 'G40' ? compensationMode : undefined,
                        dCode: currentDCode
                    });
                };

                let pos = { ...currentNcCoord };

                // 1) XY移動 (早送り)
                if (pos.x !== x || pos.y !== y) {
                    const moveXY = makeStep('G00');
                    moveXY.add(x, y, pos.z);
                    pushStep(moveXY);
                    pos = { x, y, z: pos.z };
                }

                // 2) R面へ (早送り)
                if (pos.z !== rValBase) {
                    const moveToR = makeStep('G00');
                    moveToR.add(x, y, rValBase);
                    pushStep(moveToR);
                    pos = { x, y, z: rValBase };
                }

                if (isPeck) {
                    const dir = (cycleZBase < rValBase) ? -1 : 1;
                    let currentDepth = rValBase;
                    const finalDepth = cycleZBase;

                    while (true) {
                        const remaining = Math.abs(finalDepth - currentDepth);
                        const stepAmount = Math.min(remaining, qVal as number);
                        const nextDepth = currentDepth + dir * stepAmount;

                        const feedStep = makeStep('G01');
                        feedStep.add(x, y, nextDepth);
                        pushStep(feedStep);
                        pos = { x, y, z: nextDepth };

                        currentDepth = nextDepth;
                        if (Math.abs(finalDepth - currentDepth) < 1e-9) break;

                        // retract (rapid)
                        const retractStep = makeStep('G00');
                        retractStep.add(x, y, rValBase);
                        pushStep(retractStep);
                        pos = { x, y, z: rValBase };

                        // approach back to last depth (rapid)
                        const approachStep = makeStep('G00');
                        approachStep.add(x, y, currentDepth);
                        pushStep(approachStep);
                        pos = { x, y, z: currentDepth };
                    }

                    const retractFinal = makeStep('G00');
                    retractFinal.add(x, y, escapeZBase);
                    pushStep(retractFinal);
                    pos = { x, y, z: escapeZBase };

                currentNcCoord = pos;
                } else {
                    // 3) Z深さへ (切削送り)
                    const feedToDepth = makeStep('G01');
                    feedToDepth.add(x, y, cycleZBase);
                    pushStep(feedToDepth);
                    pos = { x, y, z: cycleZBase };

                    // 4) 退避 (早送り)
                    const retract = makeStep('G00');
                    retract.add(x, y, escapeZBase);
                    pushStep(retract);
                    pos = { x, y, z: escapeZBase };

                    currentNcCoord = pos;
                }

                emittedSteps = true;
            } else if (isArcMotion) {
                const isClockwise = (motionMode === 'G02');
                const arcResult = generateArcPoints(
                    currentNcCoord.x, currentNcCoord.y, currentNcCoord.z,
                    x, y, z, r, i, j, isClockwise
                );

                if (arcResult) {
                    arcResult.linePoints.forEach((pt) => {
                        stepLinePoints.push(pt);
                        minX = Math.min(minX, pt.x); maxX = Math.max(maxX, pt.x);
                        minY = Math.min(minY, pt.y); maxY = Math.max(maxY, pt.y);
                        minZ = Math.min(minZ, pt.z); maxZ = Math.max(maxZ, pt.z);
                    });
                    arcResult.points.forEach((pt, idx) => {
                        stepMarkerPoints.push(pt);
                        stepNcCoords.push(arcResult.coords[idx]);
                    });
                } else {
                    addPt(x, y, z, x, y, z);
                }
                currentNcCoord = { x, y, z };
            } else {
                addPt(x, y, z, x, y, z);
                currentNcCoord = { x, y, z };
            }

            // work座標の現在値も更新
            currentWorkCoord = work;

            if (!emittedSteps) {
                steps.push({
                    linePoints: stepLinePoints,
                    markerPoints: stepMarkerPoints,
                    ncCoords: stepNcCoords,
                    sourceLine,
                    motionMode,
                    compensationMode: compensationMode !== 'G40' ? compensationMode : undefined,
                    dCode: currentDCode
                });
            }
        }
    });

    if (!hasInitialStep) {
        ensureInitialStep(0);
    }

    return {
        steps,
        initialRenderPoint: initialRenderPoint ?? { x: 0, y: 0, z: 0 },
        initialNcCoord: initialNcCoord ?? { x: 0, y: 0, z: 0 },
        minX, maxX,
        minY, maxY,
        minZ, maxZ,
        dValues: Array.from(dValuesSet)
    };
}


