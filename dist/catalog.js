import { parse, printParseErrorCode, visit } from 'jsonc-parser';
import { readFile } from 'node:fs/promises';
const options = { allowTrailingComma: false, disallowComments: true };
const positionOf = (line, character) => ({ line: line + 1, column: character + 1 });
export class Catalog {
    errors;
    structureErrors;
    entries;
    value;
    #keys;
    constructor(text) {
        const errors = [];
        const structureErrors = [];
        const entries = [];
        const keys = new Map();
        let arrays = 0;
        const failStructure = (error) => {
            errors.push(error);
            structureErrors.push(error);
        };
        const reject = (path, line, character) => {
            const at = positionOf(line, character);
            if (path.length === 0) {
                failStructure({ message: 'A catalog is a JSON object of keys.', ...at });
            }
            else {
                errors.push({ message: 'A catalog holds only strings and groups of keys.', ...at });
            }
        };
        visit(text, {
            onObjectProperty: (property, _offset, _length, line, character, pathSupplier) => {
                if (arrays > 0) {
                    return;
                }
                const path = [...pathSupplier().map(String), property];
                const pointer = pointerOf(path);
                if (keys.has(pointer)) {
                    failStructure({
                        message: `The key '${property}' appears twice in this group.`,
                        ...positionOf(line, character),
                    });
                }
                keys.set(pointer, { keys: path, ...positionOf(line, character) });
            },
            onArrayBegin: (_offset, _length, line, character, pathSupplier) => {
                if (arrays === 0) {
                    reject(pathSupplier(), line, character);
                }
                arrays += 1;
            },
            onArrayEnd: () => {
                arrays -= 1;
            },
            onLiteralValue: (value, _offset, _length, line, character, pathSupplier) => {
                if (arrays > 0) {
                    return;
                }
                const path = pathSupplier();
                const key = path.at(-1);
                if (typeof value === 'string' && typeof key === 'string') {
                    entries.push({ keys: path.map(String), key, value, line: line + 1, column: character + 2 });
                }
                else {
                    reject(path, line, character);
                }
            },
            onError: (error, _offset, _length, line, character) => {
                failStructure({
                    message: `This isn't valid JSON: ${printParseErrorCode(error)}.`,
                    ...positionOf(line, character),
                });
            },
        }, options);
        this.errors = errors;
        this.structureErrors = structureErrors;
        this.entries = entries;
        this.value = structureErrors.length === 0 ? parse(text, [], options) : undefined;
        this.#keys = keys;
    }
    static async read(path) {
        return new Catalog(new TextDecoder().decode(await readFile(path)));
    }
    locate(pointer) {
        const location = this.#keys.get(pointer);
        if (!location) {
            throw new Error(`The catalog has no key at ${pointer}.`);
        }
        return location;
    }
}
export const pointerOf = (path) => path.map((key) => `/${key.replaceAll('~', '~0').replaceAll('/', '~1')}`).join('');
