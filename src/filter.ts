import { DataFrame } from "./dataframe"


type Predicate = (df: DataFrame) => boolean[]


const _buildPredicate = (col: string, fn: Function) => 
    (df: DataFrame) => df.get(col).mask(fn)


class Filters {
    static equalsTo(col: string, value: unknown): Predicate {
        return _buildPredicate(col, 
            (x: unknown) => x? x === value : false)
    }

    static greaterThan(col: string, value: number): Predicate {
        return _buildPredicate(col, 
            (x: number | null) => x? x > value : false)
    }

    static lessThan(col: string, value: number): Predicate {
        return _buildPredicate(col, 
            (x: number | null) => x? x < value : false)
    }

    static isNull(col: string): Predicate {
        return Filters.equalsTo(col, null)
    }
    
    static greaterEqualsThan(col: string, value: number): Predicate {
        return Filters.or(
            Filters.greaterThan(col, value),
            Filters.equalsTo(col, value)
        )
    }

    static lessEqualsThan(col: string, value: number): Predicate {
        return Filters.or(
            Filters.lessThan(col, value),
            Filters.equalsTo(col, value)
        )
    }

    static between(col: string, _min: number, _max: number): Predicate {
        return Filters.and(
            Filters.greaterEqualsThan(col, _min), 
            Filters.lessEqualsThan(col, _max)
        )
    }

    static and(fnA: Predicate, fnB: Predicate): Predicate {
        return (df: DataFrame) => {
            const resultA = fnA(df)
            const resultB = fnB(df)
            return resultA.map(
                (x: boolean, idx: number) => x && resultB[idx] as boolean)
        }
    }

    static or(fnA: Predicate, fnB: Predicate): Predicate {
        return (df: DataFrame) => {
            const resultA = fnA(df)
            const resultB = fnB(df)
            return resultA.map((x, idx) => x || resultB[idx])
        }
    }

    static not(fn: Predicate): Predicate {
        return (df: DataFrame) => {
            const result = fn(df)
            return result.map(x => !x)
        }
    }
}       

export { Filters, Predicate }
