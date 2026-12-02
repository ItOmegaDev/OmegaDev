import type { Localized } from '../content';

/**
 * Renders both languages into the document and lets CSS pick one through
 * `html[data-lang]`. That keeps the prerendered HTML complete, avoids a
 * language flash on first paint and removes any hydration mismatch.
 */
export function T({ value }: { value: Localized }) {
  return (
    <>
      <span className="t t-uk" lang="uk">
        {value.uk}
      </span>
      <span className="t t-en" lang="en">
        {value.en}
      </span>
    </>
  );
}
