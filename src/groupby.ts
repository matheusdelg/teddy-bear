import { DataFrame, Indexes } from "./dataframe";
import { Series } from "./series";
import { Aggregation } from "./aggregations";

type Groups = Map<String, Indexes>


const _makeKey = (seriesList: Series[], idx: number): String => 
    seriesList
        .map(s => s.get(idx))
        .join("|")


const _makeKeys = (indexes: Indexes, seriesList: Series[]): [String, number][] => 
    indexes
        .map(idx => [_makeKey(seriesList, idx), idx])


const _makeSeriesList = (df: DataFrame, cols: String[]) => 
    cols
        .map(col => df.get(col))
        .map(s => s.castTo("string"))


const _groupEntries = (groups: [String, number][]) =>
    groups
        .reduce((acc, [key, idx]) => {
            const prev = acc.get(key) ?? []
            acc.set(key, [...prev, idx])
            return acc
        },
        new Map<String,Indexes>())


const _buildGroups = (df: DataFrame, cols: String[]) => {
    const seriesList = _makeSeriesList(df, cols)
    const keys = _makeKeys(df.indexes, seriesList)
    return _groupEntries(keys)
}


const _makeApplyArgs = (df: DataFrame, aggs: Aggregation[]) =>
    (idxs: Indexes) => aggs.map(fn => fn(df, idxs))


const _makeRow = (df: DataFrame, aggs: Aggregation[]) =>
    ([key, idxs]: [String, Indexes]) => [
        ...key.split("|"), 
        ..._makeApplyArgs(df, aggs)(idxs)
    ]


const _makeRows = (df: DataFrame, groups: Groups, aggs: Aggregation[]) => 
    Array
        .from(groups.entries())
        .map(_makeRow(df, aggs))


const _makeHeaders = (cols: String[], len: number) => {
    const aggHeaders = Array(len)
        .fill(0)
        .map((_, idx) => `agg_${idx}`)

    return [...cols, ...aggHeaders]
}


class GroupedDataFrame {
    private readonly groups: Groups
    private readonly df: DataFrame
    private readonly cols: String[]

    constructor(df: DataFrame, cols: String[]) {
        this.df = df
        this.cols = cols
        this.groups = _buildGroups(df, cols)
    }

    agg(...aggs: Aggregation[]): DataFrame {
        const rows = _makeRows(this.df, this.groups, aggs)
        const headers = _makeHeaders(this.cols, aggs.length)

        return DataFrame.fromRows(rows, headers)
    }
}


export { GroupedDataFrame }