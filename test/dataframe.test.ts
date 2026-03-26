import { DataFrame, createDataFrame } from "../src/dataframe";

describe("DataFrame class", () => {
  const mockHeaders = ["colA", "colB", "colC", "colD", "colE"];
  const mockData = [
    ["abc", 1, false, null, 1],
    ["bcd", 2, true, new Date(), 2],
    ["cde", 2, true, new Date(), 3],
    ["def", 1, true, new Date(), 4],
    ["efg", 2, false, null, 5],
    ["fgh", 1, false, null, 6],
  ];

  test("'DataFrame.fromRows' should return a DataFrame object", () => {
    const df = DataFrame.fromRows(mockData, mockHeaders);

    expect(df).toBeInstanceOf(DataFrame);
    expect(df.shape).toStrictEqual([6, 5]);
  });

  test("'createDataFrame' and 'DataFrame.fromRows' should have similar behavior", () => {
    const rowsWithHeader = [mockHeaders, ...mockData];

    const dfFromCreate = createDataFrame(rowsWithHeader);
    const dfFromFromRows = DataFrame.fromRows(mockData, mockHeaders);

    expect(dfFromCreate.schema).toStrictEqual(dfFromFromRows.schema);
    expect(dfFromCreate.shape).toStrictEqual(dfFromFromRows.shape);
  });
});
