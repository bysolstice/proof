export type Case = 'title' | 'sentence' | 'lower' | 'asTyped';

export type Ending = 'any' | 'none' | 'noneOrQuestion' | 'noneOrEllipsis' | 'ellipsis' | 'period' | 'periodOrQuestion';

export class ElementType {
    readonly name: string;
    readonly case: Case;
    readonly ending: Ending;

    constructor(name: string, textCase: Case, ending: Ending) {
        this.name = name;
        this.case = textCase;
        this.ending = ending;
    }

    get scope(): string {
        return this.name.charAt(0).toLowerCase() + this.name.slice(1);
    }
}

export const keyPattern = (types: readonly ElementType[]): string =>
    `(?:${types.flatMap((type) => [`(?:^|\\.)${type.scope}`, type.name]).join('|')})$`;

export const patternType = new ElementType('Pattern', 'asTyped', 'any');

export const elementTypes: readonly ElementType[] = [
    new ElementType('PageTitle', 'title', 'noneOrQuestion'),
    new ElementType('DialogTitle', 'title', 'noneOrQuestion'),
    new ElementType('AlertTitle', 'title', 'noneOrQuestion'),
    new ElementType('Heading', 'title', 'noneOrQuestion'),
    new ElementType('EmptyTitle', 'title', 'noneOrQuestion'),
    new ElementType('NotificationTitle', 'title', 'noneOrQuestion'),
    new ElementType('Button', 'title', 'noneOrEllipsis'),
    new ElementType('LoadingButton', 'title', 'ellipsis'),
    new ElementType('Link', 'title', 'none'),
    new ElementType('MenuTitle', 'title', 'none'),
    new ElementType('MenuItem', 'title', 'noneOrEllipsis'),
    new ElementType('Tab', 'title', 'none'),
    new ElementType('Segment', 'title', 'none'),
    new ElementType('NavGroup', 'title', 'none'),
    new ElementType('NavItem', 'title', 'none'),
    new ElementType('Column', 'title', 'none'),
    new ElementType('Label', 'title', 'none'),
    new ElementType('RowLabel', 'title', 'none'),
    new ElementType('Tooltip', 'title', 'none'),
    new ElementType('Status', 'title', 'none'),
    new ElementType('CheckboxLabel', 'sentence', 'none'),
    new ElementType('SwitchLabel', 'sentence', 'none'),
    new ElementType('Metadata', 'sentence', 'none'),
    new ElementType('Description', 'sentence', 'periodOrQuestion'),
    new ElementType('Hint', 'sentence', 'period'),
    new ElementType('Error', 'sentence', 'period'),
    new ElementType('AlertBody', 'sentence', 'period'),
    new ElementType('DialogBody', 'sentence', 'period'),
    new ElementType('EmptyBody', 'sentence', 'period'),
    new ElementType('NotificationBody', 'sentence', 'period'),
    new ElementType('Toast', 'sentence', 'none'),
    new ElementType('Loading', 'sentence', 'ellipsis'),
    new ElementType('PromptPlaceholder', 'sentence', 'ellipsis'),
    new ElementType('ExamplePlaceholder', 'asTyped', 'none'),
    new ElementType('AriaLabel', 'sentence', 'none'),
    new ElementType('EmailSubject', 'sentence', 'none'),
    new ElementType('Connector', 'lower', 'none'),
    new ElementType('Keywords', 'asTyped', 'any'),
    patternType,
];

export const longerTypes = (type: ElementType): ElementType[] =>
    elementTypes.filter((other) => other !== type && other.name.endsWith(type.name));
