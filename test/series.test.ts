import { Series } from "../src/series";

describe("Module: Series", () => {
  const someNumbers = [1, 2, 3, 4, 5];
  const someStrings = ["abc", "bcd", "fgh"];
  const someBools = [false, false, true];
  const someDates = [new Date(), new Date(), new Date()];
  const mixedTypes = [123, "str", false, 234.56];
  const nullable = ["hasValue", , "otherValid"];

  test("Series constructor with type inference", () => {
    const numbers = new Series(someNumbers);
    const strings = new Series(someStrings);
    const bools = new Series(someBools);
    const mixed = new Series(mixedTypes);
    const optional = new Series(nullable);

    expect(numbers.dtype).toBe("number");
    expect(strings.dtype).toBe("string");
    expect(bools.dtype).toBe("boolean");
    expect(mixed.dtype).toBe("number");
    expect(optional.dtype).toBe("string");
  });

  test("Lengths should match", () => {
    const nullableExample = new Series(nullable);

    expect(nullableExample.length).toBe(nullable.length);
  });

  test("Value from source and from 'Series.get' should match", () => {
    const refIdx = 1;
    const reference = someDates[refIdx];
    const series = new Series(someDates);

    expect(series.get(refIdx)).toStrictEqual(reference);
  });

  test("'Series.get' should return undefined when out of bounds", () => {
    const refIdx = 99;
    const series = new Series(someDates);

    expect(series.get(refIdx)).toBe(undefined);
  });

  test("'Series.mask' tautology should not contains false", () => {
    const series = new Series(someNumbers);
    const tautology = (_: any) => true;

    expect(series.mask(tautology)).not.toContain(false);
  });

  test("'Series.mask' length should match source value", () => {
    const series = new Series(someNumbers);
    const tautology = (_: any) => true;

    expect(series.mask(tautology)).toHaveLength(someNumbers.length);
  });

  test("'Series.filter' result length should match the total of 'true's in mask", () => {
    const series = new Series(someStrings);
    const numOfTrues = someBools.reduce((acc, val) => (val ? acc + 1 : acc), 0);

    expect(series.filter(someBools)).toHaveLength(numOfTrues);
  });

  test("'Series.fillsWith' should have proper length", () => {
    const series = new Series(someStrings);
    const newLength = someNumbers.length;

    expect(series.fillsWith("xyz", newLength)).toHaveLength(newLength);
  });
});
