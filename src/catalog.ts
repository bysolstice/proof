import { parse, printParseErrorCode, visit } from 'jsonc-parser';
import type { JSONPath } from 'jsonc-parser';
import { readFile } from 'node:fs/promises';

type Position = {
    line: number;
    column: number;
};

export type KeyLocation = Position & {
    keys: string[];
};

export type CatalogEntry = KeyLocation & {
    key: string;
    value: string;
};

export type CatalogError = Position & {
    message: string;
};

const options = { allowTrailingComma: false, disallowComments: true } as const;

const positionOf = (line: number, character: number): Position => ({ line: line + 1, column: character + 1 });

export class Catalog {
    readonly errors: readonly CatalogError[];
    readonly structureErrors: readonly CatalogError[];
    readonly entries: readonly CatalogEntry[];
    readonly value: unknown;
    readonly #keys: ReadonlyMap<string, KeyLocation>;

    constructor(text: string) {
        const errors: CatalogError[] = [];
        const structureErrors: CatalogError[] = [];
        const entries: CatalogEntry[] = [];
        const keys = new Map<string, KeyLocation>();
        let arrays = 0;

        const failStructure = (error: CatalogError): void => {
            errors.push(error);
            structureErrors.push(error);
        };

        const reject = (path: JSONPath, line: number, character: number): void => {
            const at = positionOf(line, character);

            if (path.length === 0) {
                failStructure({ message: 'A catalog is a JSON object of keys.', ...at });
            } else {
                errors.push({ message: 'A catalog holds only strings and groups of keys.', ...at });
            }
        };

        visit(
            text,
            {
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
                    } else {
                        reject(path, line, character);
                    }
                },
                onError: (error, _offset, _length, line, character) => {
                    failStructure({
                        message: `This isn't valid JSON: ${printParseErrorCode(error)}.`,
                        ...positionOf(line, character),
                    });
                },
            },
            options,
        );

        this.errors = errors;
        this.structureErrors = structureErrors;
        this.entries = entries;
        this.value = structureErrors.length === 0 ? parse(text, [], options) : undefined;
        this.#keys = keys;
    }

    static async read(path: string): Promise<Catalog> {
        return new Catalog(new TextDecoder().decode(await readFile(path)));
    }

    locate(pointer: string): KeyLocation {
        const location = this.#keys.get(pointer);

        if (!location) {
            throw new Error(`The catalog has no key at ${pointer}.`);
        }

        return location;
    }
}

export const pointerOf = (path: string[]): string =>
    path.map((key) => `/${key.replaceAll('~', '~0').replaceAll('/', '~1')}`).join('');
