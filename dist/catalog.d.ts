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
export declare class Catalog {
    #private;
    readonly errors: readonly CatalogError[];
    readonly structureErrors: readonly CatalogError[];
    readonly entries: readonly CatalogEntry[];
    readonly value: unknown;
    constructor(text: string);
    static read(path: string): Promise<Catalog>;
    locate(pointer: string): KeyLocation;
}
export declare const pointerOf: (path: string[]) => string;
export {};
