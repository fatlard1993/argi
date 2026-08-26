# Argi
> src/argi.js

The caller declares a schema -- what arguments to expect and what types they should become -- and the parser converts raw argv strings into a typed plain object ready for use. Nothing enters the output without a declaration; nothing declared is missing without either a value or a default.

## Argument kinds are declared, not inferred
- argv can contain three distinct kinds of input: a named command word, named flags, and positional trailing arguments -- the caller names each kind explicitly so the parser never has to guess
  - does a declared command consume the first word before flags are processed?
  - does a flag still resolve correctly when a command word precedes it?
  - does a tail argument capture its slot after all flags are consumed?
  - does input spanning all three categories resolve correctly from one shared argv array?

## Command parsing stops at the first flag, not just at a matched command
- when commands are declared but the caller only passes flags, command parsing stops as soon as it sees a flag-like token instead of treating that token as an unrecognized command -- commands are optional per invocation even when the schema declares them
  - does command parsing stop at the first flag when no command word is present?

## A falsy option declaration is a no-op, not a crash
- declaring an option with a falsy config (`{ someFlag: null }`) is silently ignored throughout the whole parse -- registration, flag matching, and default-value application all treat it the same way, rather than one of them tolerating it and another crashing on it
  - new Subject({ options: { good: { type: 'boolean' }, bad: null }, argv: ['--good'], parse: true }) captures a -> a.options.good === true && a.options.bad === undefined

## The declared name is always the output key
- a flag may be invoked by any of its aliases, but the result object always carries the name the caller declared -- aliases are input shortcuts, not output keys
  - new Subject({ options: { verbose: { type: 'boolean', alias: 'v' } }, argv: ['-v'], parse: true }) captures a -> a.options.verbose === true && a.options.v === undefined
  - new Subject({ options: { verbose: { type: 'boolean', alias: 'v' } }, argv: ['--verbose'], parse: true }) captures a -> a.options.verbose === true

## Defaults fill in only after parsing completes
- defaults do not participate in parsing; they are applied to any flag absent from the input only after the full parse cycle finishes
  - does an absent flag receive its declared default value?

## Optional flags with no default remain absent in the output
- a flag that is optional, has no default value, and is not provided in argv does not appear in the options object at all -- it is not set to null, empty string, or any other placeholder
- this is the third state: required+missing throws, optional+missing+default fills, optional+missing+no-default → absent
  - does an optional flag with no default produce result.flag → absent when not provided in argv?

## Required applies to flags and tail arguments
- required is not exclusive to flags -- tail arguments can also be marked required; the rule is the same across both categories
  - does a missing required flag cause parse to fail?
  - does a missing required tail argument cause parse to fail?

## Unrecognized input is always an error
- the parser accepts only declared arguments; any unrecognized flag or leftover positional is an error, not a silent pass-through
  - does an unrecognized flag cause parse to fail?

## Registering options copies the caller's schema, not a reference to it
- each flag's definition is cloned into the parser's own config when options are registered; mutating the object the caller originally passed after construction has no effect on the parser's registered flags
  - does mutating the caller's original option object after construction leave the registered flag config unchanged?
