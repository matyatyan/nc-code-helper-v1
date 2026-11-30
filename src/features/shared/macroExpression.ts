// マクロ式の評価結果と、式を読み終えた位置。
interface ParsedExpression {
    value: number | undefined;
    end: number;
}

// NC コードから抽出したアドレスワード。
export interface NcWord {
    letter: string;
    value: string;
    index: number;
}

// パック BCD 表現を通常の 10 進整数へ変換する。
function bcdToBinary(value: number): number | undefined {
    if (!Number.isSafeInteger(value) || value < 0) {
        return undefined;
    }

    const digits = value.toString(16);
    if (!/^[0-9a-f]+$/i.test(digits) || /[a-f]/i.test(digits)) {
        return undefined;
    }

    const binaryValue = Number(digits);
    return Number.isSafeInteger(binaryValue) ? binaryValue : undefined;
}

// 10 進整数をパック BCD 表現へ変換する。
function binaryToBcd(value: number): number | undefined {
    if (!Number.isSafeInteger(value) || value < 0) {
        return undefined;
    }

    let bcdValue = 0;
    for (const digit of value.toString()) {
        bcdValue = bcdValue * 16 + Number(digit);
        if (!Number.isSafeInteger(bcdValue)) {
            return undefined;
        }
    }
    return bcdValue;
}

// マクロ式を指定位置から解析する。
function parseMacroExpression(
    expression: string,
    variables: Map<number, number>,
    startIndex = 0
): ParsedExpression {
    let index = startIndex;

    // 式中の空白を読み飛ばす。
    const skipWhitespace = (): void => {
        while (/\s/.test(expression[index] ?? '')) {
            index++;
        }
    };

    // 関数名と引数を読み取り、対応する値を計算する。
    const parseFunction = (name: string): number | undefined => {
        skipWhitespace();
        if (expression[index] !== '[') {
            return undefined;
        }

        index++;
        const firstArgument = parseExpression();
        skipWhitespace();
        if (expression[index] !== ']') {
            return undefined;
        }
        index++;
        if (firstArgument === undefined) {
            return undefined;
        }

        if (name === 'ATAN') {
            skipWhitespace();
            if (expression[index] !== '/') {
                return undefined;
            }
            index++;
            skipWhitespace();
            if (expression[index] !== '[') {
                return undefined;
            }
            index++;
            const secondArgument = parseExpression();
            skipWhitespace();
            if (expression[index] !== ']') {
                return undefined;
            }
            index++;
            if (secondArgument === undefined || (firstArgument === 0 && secondArgument === 0)) {
                return undefined;
            }

            const angle = Math.atan2(firstArgument, secondArgument) * 180 / Math.PI;
            return angle < 0 ? angle + 360 : angle;
        }

        switch (name) {
            case 'SQRT': return Math.sqrt(firstArgument);
            case 'ABS': return Math.abs(firstArgument);
            case 'SIN': return Math.sin(firstArgument * Math.PI / 180);
            case 'COS': return Math.cos(firstArgument * Math.PI / 180);
            case 'TAN': return Math.tan(firstArgument * Math.PI / 180);
            case 'EXP': return Math.pow(10, firstArgument);
            case 'LN': return Math.log(firstArgument);
            case 'ROUND': return Math.round(firstArgument);
            case 'FIX': return Math.floor(firstArgument);
            case 'FUP': return Math.ceil(firstArgument);
            case 'BIN': return bcdToBinary(firstArgument);
            case 'BCD': return binaryToBcd(firstArgument);
            default: return undefined;
        }
    };

    // 単項演算子、括弧、関数、変数、数値から因子を読み取る。
    const parseFactor = (): number | undefined => {
        skipWhitespace();
        const character = expression[index];

        if (character === '+' || character === '-') {
            index++;
            const value = parseFactor();
            return value === undefined ? undefined : character === '-' ? -value : value;
        }

        if (character === '[' || character === '(') {
            const closingCharacter = character === '[' ? ']' : ')';
            index++;
            const value = parseExpression();
            skipWhitespace();
            if (expression[index] !== closingCharacter) {
                return undefined;
            }
            index++;
            return value;
        }

        const functionMatch = expression.slice(index).match(/^(SQRT|ABS|SIN|COS|TAN|ATAN|EXP|LN|ROUND|FIX|FUP|BIN|BCD)\b/i);
        if (functionMatch) {
            index += functionMatch[0].length;
            return parseFunction(functionMatch[1].toUpperCase());
        }

        const variableMatch = expression.slice(index).match(/^#(\d+)/);
        if (variableMatch) {
            index += variableMatch[0].length;
            return variables.get(Number(variableMatch[1]));
        }

        const numberMatch = expression.slice(index).match(/^(?:\d+(?:\.\d*)?|\.\d+)(?:[Ee][+-]?\d+)?/);
        if (!numberMatch) {
            return undefined;
        }
        index += numberMatch[0].length;
        return Number(numberMatch[0]);
    };

    // 因子を読み取り、乗算・除算を評価する。
    const parseTerm = (): number | undefined => {
        let value = parseFactor();
        if (value === undefined) {
            return undefined;
        }

        while (true) {
            skipWhitespace();
            const operator = expression[index];
            if (operator !== '*' && operator !== '/') {
                return value;
            }
            index++;
            const right = parseFactor();
            if (right === undefined) {
                return undefined;
            }
            value = operator === '*' ? value * right : value / right;
        }
    };

    // 項を読み取り、加算・減算を評価する。
    const parseExpression = (): number | undefined => {
        let value = parseTerm();
        if (value === undefined) {
            return undefined;
        }

        while (true) {
            skipWhitespace();
            const operator = expression[index];
            if (operator !== '+' && operator !== '-') {
                return value;
            }
            index++;
            const right = parseTerm();
            if (right === undefined) {
                return undefined;
            }
            value = operator === '+' ? value + right : value - right;
        }
    };

    const value = parseExpression();
    skipWhitespace();
    return {
        value: value !== undefined && Number.isFinite(value) ? value : undefined,
        end: index
    };
}

// マクロ式を評価する。式が不正、または未定義の変数を含む場合は undefined を返す。
export function evaluateMacroExpression(
    expression: string,
    variables: Map<number, number>
): number | undefined {
    const parsed = parseMacroExpression(expression, variables);
    return parsed.value !== undefined && parsed.end === expression.length
        ? parsed.value
        : undefined;
}

// 評価に成功した式は数値文字列にし、評価できない式は元の文字列のまま返す。
export function resolveMacroValue(
    expression: string,
    variables: Map<number, number>
): string {
    return String(evaluateMacroExpression(expression, variables) ?? expression);
}

// NC コードからアドレスワードを抽出し、関数式を含む値もまとめて取得する。
export function extractNcWords(code: string, allowedLetters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'): NcWord[] {
    const words: NcWord[] = [];
    const variables = new Map<number, number>();
    const numberPattern = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)/;
    const variablePattern = /^#\d+/;
    const functionPattern = /^(?:SQRT|ABS|SIN|COS|TAN|ATAN|EXP|LN|ROUND|FIX|FUP|BIN|BCD)\b/i;

    for (let index = 0; index < code.length; index++) {
        // 関数名の先頭文字を軸ワードとして扱わず、関数式全体を読み飛ばす。
        const functionMatch = code.slice(index).match(functionPattern);
        if (functionMatch && !/[A-Z]/i.test(code[index - 1] ?? '')) {
            const parsed = parseMacroExpression(code, variables, index);
            if (parsed.end > index) {
                index = parsed.end - 1;
                continue;
            }
        }

        const letter = code[index].toUpperCase();
        if (!allowedLetters.includes(letter) || /[A-Z]/i.test(code[index - 1] ?? '')) {
            continue;
        }

        const valueStart = index + 1;
        let valueEnd = valueStart;
        if (code[valueStart] === '[') {
            let depth = 0;
            for (let cursor = valueStart; cursor < code.length; cursor++) {
                if (code[cursor] === '[') depth++;
                else if (code[cursor] === ']') {
                    depth--;
                    if (depth === 0) {
                        valueEnd = cursor + 1;
                        break;
                    }
                }
            }
        } else {
            const remaining = code.slice(valueStart);
            const match = remaining.match(variablePattern) ?? remaining.match(numberPattern);
            if (match) {
                valueEnd = valueStart + match[0].length;
            } else if (functionPattern.test(remaining)) {
                const parsed = parseMacroExpression(code, variables, valueStart);
                valueEnd = parsed.end;
                while (valueEnd > valueStart && /\s/.test(code[valueEnd - 1])) {
                    valueEnd--;
                }
            }
        }

        if (valueEnd > valueStart) {
            words.push({
                letter,
                value: code.slice(valueStart, valueEnd),
                index
            });
            index = valueEnd - 1;
        }
    }

    return words;
}

// NC行から括弧コメントとセミコロン以降のコメントを取り除く。
export function stripNcComments(line: string): string {
    return line.replace(/\([^)]*(?:\)|$)/g, '').split(';', 1)[0];
}

// コメントを除いたNC行が G65 マクロ呼び出しを含むか判定する。
export function isMacroCallLine(line: string): boolean {
    return /(?<![A-Z])G0*65(?![\d.])/i.test(stripNcComments(line));
}

// NC行内のマクロ変数代入を評価して変数マップを更新し、代入部分を除いた行を返す。
export function updateMacroVariablesFromLine(line: string, variables: Map<number, number>): string {
    const commentFreeLine = stripNcComments(line);
    const assignmentPattern = /#(\d+)\s*=/gi;
    const assignments: { start: number; end: number }[] = [];
    let assignmentMatch: RegExpExecArray | null;

    while ((assignmentMatch = assignmentPattern.exec(commentFreeLine)) !== null) {
        const parsed = parseMacroExpression(commentFreeLine, variables, assignmentPattern.lastIndex);
        if (parsed.value === undefined || parsed.end <= assignmentPattern.lastIndex) {
            assignmentPattern.lastIndex = assignmentPattern.lastIndex + 1;
            continue;
        }

        variables.set(Number(assignmentMatch[1]), parsed.value);
        assignments.push({ start: assignmentMatch.index, end: parsed.end });
        assignmentPattern.lastIndex = parsed.end;
    }

    let result = commentFreeLine;
    for (const assignment of assignments.reverse()) {
        result = `${result.slice(0, assignment.start)} ${result.slice(assignment.end)}`;
    }
    return result;
}
