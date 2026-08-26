# Type System
> src/argi.js

The parser's core job: convert raw argv strings into values the caller can use directly. The mechanism is a transform map -- type names are keys, conversion functions are values. Built-in types cover the common shapes; the map is replaceable so callers can extend or override any type. Validation runs after conversion, so the test function always sees the typed value the code will actually work with.

## The transform map is the conversion layer
- built-in types are defaults in the transform map -- replacing one changes how every flag of that type is coerced, across all options
  - new Subject({ defaults: { transform: { string: v => v.toUpperCase() } }, options: { alpha: { type: 'string' }, beta: { type: 'string' } }, argv: ['--alpha', 'x', '--beta', 'y'], parse: true }) captures r -> r.options.alpha === 'X' && r.options.beta === 'Y'

## Built-in types cover the common input shapes
- the map ships with implementations for string, boolean, integer, number, json, and csv -- the caller picks the right shape for each flag
  - new Subject({ options: { count: { type: 'integer' } }, argv: ['--count', '42'], parse: true }) captures a -> a.options.count === 42
  - new Subject({ options: { flag: { type: 'boolean' } }, argv: ['--flag'], parse: true }) captures a -> a.options.flag === true

## A per-flag transform replaces the type default entirely
- a transform defined on a specific flag takes the place of whatever the type-level transform would have done -- the flag's declared type becomes irrelevant when a transform is present
  - does a flag-level transform override the built-in type conversion?

## Validation receives the already-coerced value
- the test function runs after the transform; it sees what the code will actually use, not the raw input string
  - does a failing custom test cause parse to fail?

## The json type produces the parsed value, not the raw string
- a `type: 'json'` flag's output is the actual parsed object -- callers read it directly, with no separate JSON.parse step of their own
  - new Subject({ options: { data: { type: 'json' } }, argv: ['--data', '{"x":1}'], parse: true }) captures a -> a.options.data.x === 1
