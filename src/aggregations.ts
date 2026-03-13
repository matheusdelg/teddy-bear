import { DataFrame, Indexes } from "./dataframe"



type Aggregator = {
    init: () => unknown
    step: (state: any, value: any) => unknown
    finalize: (state: any) => unknown
    column: String
}

type Aggregation = (df: DataFrame, idxs: Indexes) => unknown


const _buildAggregator = (
    col: String, 
    init: () => unknown, 
    step: (acc: any, value: any) => unknown,
    finalize: (acc: any) => unknown
): Aggregation =>
    (df: DataFrame, idxs: Indexes) => 
      df
        .get(col)
        .agg({column: col, init, step, finalize}, idxs )


class Aggregators {
    static sum(col: String): Aggregation {
        return _buildAggregator(
            col,
            () => 0,
            (acc: number, value: number) => acc + (value ?? 0),
            acc => acc
        )
    }

    static avg(col: String): Aggregation {
        return _buildAggregator(
            col,
            () => 0,
            (acc, value: number) => ({
                sum: acc.sum + (value ?? 0),
                len: acc.len + (value? 1 : 0)
            }),
            acc => (acc.sum / acc.len)
        )
    }

    static count(col: String): Aggregation {
        return _buildAggregator(
            col,
            () => 0,
            (acc, value: number) => acc + (value? 1:0),
            acc => acc
        )        
    }
}


export { Aggregators, Aggregator, Aggregation }