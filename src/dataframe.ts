import { Predicate } from "./filter"
import { GroupedDataFrame } from "./groupby"
import { Series } from "./series"
import { DataType, Row, Column } from "./types"


type Schema = Map<String, DataType>
type Frame  = Map<String, Series>
type Indexes = number[]


const _validateWidth = (data: Series[], schema: Schema) => {
    const dataWidth = data.length
    const schemaWidth = Array.from(schema.keys()).length
    const msg = `Data vs schema column width mismatch.` +
     `Data columns: ${dataWidth}, Schema columns: ${schemaWidth}`

    if (dataWidth != schemaWidth)
        throw new Error(msg)
}

const _validateHeight = (data: Series[]) => {
    const getLengths = (s: Series) => s.length
    const hasSameLength = (l: Number) => l == firstLength
    const msg = `Not all data series have the same length.` + 
    ` Consider using "Series.fillsWith" method`

    const firstLength = data[0].length
    const allEntriesWithSameLength = data
        .map(getLengths)
        .filter(hasSameLength)
        .reduce((acc, value) => acc && value)

    if (!allEntriesWithSameLength)
        throw new Error(msg)
}

const _selectFrom = (items: Map<String, unknown>) =>
    (key: String): unknown => items.get(key)!

const _buildMap = (keys: String[], values: unknown[]) => {
    const entries = keys.map((key, idx) => [key, values[idx]])

    return new Map(Object.fromEntries(entries))
}

const _rowsToColumns = (rows: Row[]): Column[] => {
    let columns = Array(rows[0].length)
    rows.forEach(
        row => row.forEach(
            (item, idx) => columns[idx].concat(item)
        )
    )
    return columns
}


const createDataFrame = (rows: Row[], headers?: String[]): DataFrame => {
    if (!headers) {
        headers = rows[0] as String[]
        rows.pop()
    }

    const series = _rowsToColumns(rows)
        .map(col => new Series(col as Column))

    const dtypes = series.map(s => s.dtype)

    return new DataFrame(series, _buildMap(headers, dtypes) as Schema)
}


class DataFrame {

    private readonly _data: Frame
    readonly schema: Schema

    constructor(data: Series[], schema: Schema) {
        _validateWidth(data, schema)
        _validateHeight(data)

        this._data = new Map() as Frame
        this.schema = schema

        schema.entries().map(([col, dtype], idx) =>
            this._data.set(col, data[idx].castTo(dtype))
        )
    }

    get shape(): [Number, Number] {
        const frame = Array.from(this._data.values())

        return [
            frame[0].length, // Height (rows)
            frame.length     // Width  (cols)
        ]
    }

    get indexes(): Indexes {
        return Array.from(
            {length: this.shape[0] as number}, (_, i) => i
        )
    }

    get(column: String): Series {
        return this._data.get(column)!
    }

    select(...cols: String[]): DataFrame {
        const schemaFilter = _selectFrom(this.schema)
        const frameFilter  = _selectFrom(this._data)

        const filteredSchema = cols.map(schemaFilter)
        const newSchema = _buildMap(cols, filteredSchema) as Schema

        const newFrame  = cols.map(frameFilter) as Series[]

        return new DataFrame(newFrame, newSchema)
    }

    where(predicate: Predicate): DataFrame {
        const bitMask = predicate(this)
        const updatedFrame = Array.from(this._data.values())
            .map(s => s.filter(bitMask))

        return new DataFrame(updatedFrame, this.schema)
    }

    with(name: String, values: Series): DataFrame {
        const newFrame = new Map<String, Series>(this._data)
        const newSchema = new Map<String, DataType>(this.schema)
        
        newFrame.set(name, values)
        newSchema.set(name, values.dtype)

        return new DataFrame([...newFrame.values()], newSchema)
    }

    groupBy(...cols: String[]): GroupedDataFrame {
        return new GroupedDataFrame(this, cols)
    }

    static fromRows(rows: Row[], headers: String[]) {
        const cols = _rowsToColumns(rows)
        const data = cols.map(col => new Series(col))
        const schema = headers.map((h, idx) => [h, data[idx].dtype])
        
        return new DataFrame(data, new Map(Object.fromEntries(schema)) as Schema)
    }
}


export { createDataFrame, DataFrame, Schema, Frame, Indexes }