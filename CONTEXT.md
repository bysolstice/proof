# Proof

The copy ruleset shared by every Solstice product. This glossary fixes the words its rules and ADRs use.

## Language

**Catalog Format**:
The shape an app keeps its message catalogs in: plain strings, nested or flat, or FormatJS source catalogs. Each format has its own **Reader** and its own catalog schema.
_Avoid_: Catalog type, file format, parser

**Reader**:
The part of `proof` that turns a catalog in one **Catalog Format** into key and message pairs, and descriptions where the format has them, for the rules to check.
_Avoid_: Parser, loader, adapter

**Connector**:
The element type of a word or short phrase that joins two elements, such as "or" between two buttons. It's lowercase and has no ending.
_Avoid_: Separator, divider, conjunction
