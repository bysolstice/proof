import { parse, printParseErrorCode, visit } from 'jsonc-parser';
import { readFile } from 'node:fs/promises';
const options = { allowTrailingComma: false, disallowComments: true };
export class Catalog {
    errors;
    entries;
    value;
    #keys;
    constructor(text) {
        const errors = [];
        const entries = [];
        const keys = new Map();
        let key = '';
        let arrays = 0;
        const reject = (path, line, character) => {
            errors.push({
                message: path.length === 0
                    ? 'A catalog is a JSON object of keys.'
                    : 'A catalog holds only strings and groups of keys.',
                line: line + 1,
                column: character + 1,
            });
        };
        visit(text, {
            onObjectProperty: (property, _offset, _length, line, character, pathSupplier) => {
                if (arrays > 0) {
                    return;
                }
                const path = [...pathSupplier().map(String), property];
                const pointer = pointerOf(path);
                if (keys.has(pointer)) {
                    errors.push({
                        message: `The key '${property}' appears twice in this group.`,
                        line: line + 1,
                        column: character + 1,
                    });
                }
                key = property;
                keys.set(pointer, { keys: path, line: line + 1, column: character + 1 });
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
                if (typeof value === 'string' && path.length > 0) {
                    entries.push({ keys: path.map(String), key, value, line: line + 1, column: character + 2 });
                }
                else {
                    reject(path, line, character);
                }
            },
            onError: (error, _offset, _length, line, character) => {
                errors.push({
                    message: `This isn't valid JSON: ${printParseErrorCode(error)}.`,
                    line: line + 1,
                    column: character + 1,
                });
            },
        }, options);
        this.errors = errors;
        this.entries = entries;
        this.value = errors.length === 0 ? parse(text, [], options) : undefined;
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
const pointerOf = (path) => path.map((key) => `/${key.replaceAll('~', '~0').replaceAll('/', '~1')}`).join('');
