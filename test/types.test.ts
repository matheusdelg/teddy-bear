import { isType, isEmpty } from "../src/types";

describe("Module: Types", () => {
  const isString = isType("string");
  const isNumber = isType("number");
  const isDate = isType("date");
  const isBoolean = isType("boolean");

  test("'isType' should identify 'string' type:", () => {
    const testValue = "someString";

    expect(isString(testValue)).toBe(true);

    expect(isNumber(testValue)).toBe(false);
    expect(isBoolean(testValue)).toBe(false);
    expect(isDate(testValue)).toBe(false);
  });

  test("'isType' should identify 'number' type:", () => {
    const testValue = 123.45;

    expect(isNumber(testValue)).toBe(true);

    expect(isString(testValue)).toBe(false);
    expect(isBoolean(testValue)).toBe(false);
    expect(isDate(testValue)).toBe(false);
  });

  test("'isType' should identify 'date' type:", () => {
    const testValue = new Date();

    expect(isDate(testValue)).toBe(true);

    expect(isBoolean(testValue)).toBe(false);
    expect(isString(testValue)).toBe(false);
    expect(isNumber(testValue)).toBe(false);
  });

  test("'isType' should identify 'boolean' type:", () => {
    const testValue = false;

    expect(isBoolean(testValue)).toBe(true);

    expect(isDate(testValue)).toBe(false);
    expect(isString(testValue)).toBe(false);
    expect(isNumber(testValue)).toBe(false);
  });

  test("'isEmpty' should identify empty strings, null and undefined, but not zero:", () => {
    var x;

    expect(isEmpty(null)).toBe(true);
    expect(isEmpty(x)).toBe(true);
    expect(isEmpty("")).toBe(true);

    expect(isEmpty(" ")).toBe(false);
    expect(isEmpty(0)).toBe(false);
    expect(isEmpty(0.0)).toBe(false);
  });
});
