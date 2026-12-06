// Test-only stand-in for @nestjs/mapped-types, which Jest cannot load.
// The e2e tests never exercise the update DTOs, so a bare class is enough.
export function PartialType(_classRef: unknown): new () => object {
  return class {};
}
export function PickType(_classRef: unknown, _keys: readonly string[]): new () => object {
  return class {};
}
export function OmitType(_classRef: unknown, _keys: readonly string[]): new () => object {
  return class {};
}
export function IntersectionType(..._classRefs: unknown[]): new () => object {
  return class {};
}