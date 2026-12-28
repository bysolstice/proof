export declare const maxVariants = 20;
export type Variant = {
    text: string;
    branches: string[];
};
type MessageProblem = {
    check: string;
    message: string;
};
export declare class Message {
    readonly variants: Variant[];
    readonly problems: MessageProblem[];
    constructor(source: string);
}
export {};
