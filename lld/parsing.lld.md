# Flag Parsing
> src/argi.js

The rules for how flags are recognized and their values extracted. Two goals: unambiguous recognition regardless of how the user typed the input, and clear failure when a flag is misused.

## Flag assignment forms are equivalent
- `--flag value` and `--flag=value` are two spellings of the same thing -- the caller receives identical output regardless of which form the user typed
  - new Subject({ options: { name: { type: 'string' } }, argv: ['--name', 'John'], parse: true }) captures a -> a.options.name === 'John'
  - new Subject({ options: { name: { type: 'string' } }, argv: ['--name=John'], parse: true }) captures a -> a.options.name === 'John'

## `--` makes everything after it opaque
- the `--` separator signals end-of-flags; nothing after it is interpreted as a flag or a command
  - does a flag-like string after `--` remain unparsed?
  - does the flag before `--` still parse correctly when extra content follows?

## Boolean presence is implicit; `--no-` negates
- a boolean flag in argv evaluates to true without a value token; `--no-flagname` evaluates to false without needing a separate option declaration
  - new Subject({ options: { color: { type: 'boolean' } }, argv: ['--no-color'], parse: true }) captures a -> a.options.color === false

## Short flags can be chained
- multiple single-character flags written as one token (`-abc`) each set their own option independently
  - new Subject({ options: { alpha: { type: 'boolean', alias: 'a' }, bravo: { type: 'boolean', alias: 'b' } }, argv: ['-ab'], parse: true }) captures r -> r.options.alpha === true && r.options.bravo === true

## Non-boolean flags must be followed by a value
- a non-boolean flag with no following value is an error -- the parser does not silently assign null or undefined
  - does a non-boolean flag without a value cause parse to fail?

## Tail arguments can capture all remaining tokens
- a tail argument declared with `rest: true` captures all remaining positional tokens as an array rather than a single value -- this is the standard pattern for file-list and variadic arguments
  - new Subject({ tail: [{ name: 'files', rest: true }], argv: ['x.txt', 'y.txt'], parse: true }) captures r -> r.options.files.length === 2 && r.options.files[0] === 'x.txt'
