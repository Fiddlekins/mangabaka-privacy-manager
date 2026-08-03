type IsEqual<X, Y> =
  (<T>() => T extends X ? 1 : 2) extends (<T>() => T extends Y ? 1 : 2) ? true : false;

export function assertTypeEquivalence<X, Y>(_proof: IsEqual<X, Y> extends true ? true : "Types are not equivalent") {
}

// This function has no runtime cost, but should make the TS compiler throw errors when used with two types that aren't
//   equivalent.
// The main purpose is to try to smooth over the need to define types twice for data that both consumes the MangaBaka
//   API type definitions whilst also needing zod schemas to validate stored or imported data.
