export declare const maxVariants = 20;
export declare const sampleValue = 2;
export type Variant = {
    text: string;
    branches: string[];
};
export type MessageProblem = {
    check: string;
    message: string;
};
export declare class Message {
    readonly variants: Variant[];
    readonly problems: MessageProblem[];
    constructor(source: string);
}
