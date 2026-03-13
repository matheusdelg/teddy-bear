type Row = unknown[]
type DataType = "string" | "number" | "boolean" | "date"  | "empty"

type Column = unknown[]


const _isPrimitive = (dtype: DataType) =>
    (x: unknown) => (typeof x === dtype)

const _isString = _isPrimitive("string")

const _isBoolean = _isPrimitive("boolean")

const _isNumber = _isPrimitive("number")

const _isDate = (x: unknown): boolean =>
    x instanceof Date

const isEmpty = (x: unknown): boolean =>
    (x === undefined) || (x === null) || (x === "")

const isType = (x: DataType) => {
    switch (x) {
        case "string":  return (v: unknown) =>_isString(v)
        case "boolean": return (v: unknown) =>_isBoolean(v)
        case "number":  return (v: unknown) =>_isNumber(v)
        case "date":    return (v: unknown) =>_isDate(v)
    }
    throw new Error(`Could not infer type '${x}'.`)
}


export { Column, Row, DataType, isType, isEmpty }