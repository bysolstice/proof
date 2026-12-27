import { parse, printParseErrorCode, visit } from 'jsonc-parser';
import type { JSONPath } from 'jsonc-parser';
import { readFile } from 'node:fs/promises';

export type Position = {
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

export class Catalog {
    readonly errors: readonly CatalogError[];
    readonly entries: readonly CatalogEntry[];
    readonly value: unknown;
    readonly #keys: ReadonlyMap<string, KeyLocation>;

    constructor(text: string) {
        const errors: CatalogError[] = [];
        const entries: CatalogEntry[] = [];
        const keys = new Map<string, KeyLocation>();
        let key = '';
        let arrays = 0;

        const reject = (path: JSONPath, line: number, character: number): void => {
            errors.push({
                message:
                    path.length === 0
                        ? 'A catalog is a JSON object of keys.'
                        : 'A catalog holds only strings and groups of keys.',
                line: line + 1,
                column: character + 1,
            });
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
                    } else {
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
            },
            options,
        );

        this.errors = errors;
        this.entries = entries;
        this.value = errors.length === 0 ? parse(text, [], options) : undefined;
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

const pointerOf = (path: string[]): string =>
    path.map((key) => `/${key.replaceAll('~', '~0').replaceAll('/', '~1')}`).join('');
