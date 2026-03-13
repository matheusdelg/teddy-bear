import { Indexes } from "./dataframe";
import { Column, DataType, isType, isEmpty } from "./types";
import { Aggregator } from "./aggregations";


const _inferType = (array: Column): DataType => {
    const nonEmptyValue = array.find(x => !isEmpty(x))
    const allowedTypes = ["string", "number", "boolean", "date", "formula"]

    allowedTypes.map((t: string) => {
        if (isType(t as DataType)(nonEmptyValue))
            return t
    })
    return "empty"
}

const castFromType = (dtype: DataType) => {
    const casters = {
        string:  (array: Column) => array.map((x) => String(x)),
        number:  (array: Column) => array.map((x) => Number(x)),
        boolean: (array: Column) => array.map((x) => Boolean(x)),
        formula: (array: Column) => array.map((x) => String(x)),
        date:    (array: Column) => array.map((x) => new Date(x as string)),
        empty:   (array: Column) => array.map(_ => null)
    }
    return casters[dtype]
}


class Series {
    private _array: Column
    private _dtype: DataType

    constructor(array: Column, dtype?: DataType) {
        if (!dtype)
            dtype = _inferType(array)

        this._array = castFromType(dtype)(array)
        this._dtype = dtype as DataType
    }

    get length() {
        return this._array.length
    }

    get dtype() {
        return this._dtype
    }

    agg(aggr: Aggregator, idxs: Indexes) {
        let state = aggr.init()

        idxs.forEach(idx => {
            const value = this.get(idx)
            state = aggr.step(state, value)
        })

        return aggr.finalize(state)
    }

    get(idx: number): unknown {
        return this._array[idx]!
    }

    mask(fn: any): boolean[] {
        return this._array.map(fn)
    } 

    filter(bitMask: boolean[]): Series {
        const preFilter = bitMask.map((bit, idx) => bit? this._array[idx] : undefined)
        const newArray = preFilter.filter(x => x !== undefined)

        return new Series(newArray, this._dtype)
    }

    apply(fn: Function, dtype?: DataType) {
        const appliedValues = this._array.map(x => fn(x))
        const dataType = dtype ?? this._dtype

        return new Series(appliedValues, dataType)
    }

    castTo(dtype: DataType) {
        const castTo = castFromType(dtype)
        const parsedData = castTo(this._array)
        const newDataType = dtype as DataType

        return new Series(parsedData, newDataType)
    }

    fillsWith(value: unknown, n: number): Series {
        if (n <= this.length)
            return this

        const remaining = Array(n - this.length).fill(value)
        const newData = [...this._array, ...remaining]

        return new Series(newData, this._dtype)
    }
}

export { Series }