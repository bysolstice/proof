export type Case = 'title' | 'sentence' | 'asTyped';
export type Ending = 'none' | 'noneOrQuestion' | 'noneOrEllipsis' | 'ellipsis' | 'period' | 'periodOrQuestion';
export declare class ElementType {
    readonly name: string;
    readonly case: Case;
    readonly ending: Ending;
    constructor(name: string, textCase: Case, ending: Ending);
    get scope(): string;
}
export declare const keyPattern: (types: readonly ElementType[]) => string;
export declare const elementTypes: readonly ElementType[];
export declare const longerTypes: (type: ElementType) => ElementType[];
