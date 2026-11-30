/**
 * Sets the value at path of object. If a portion of path doesn’t exist it’s created. This is
 * inspired by Lodash's set function, but is simplified to accommodate our use case.
 * For more details, see https://lodash.com/docs/4.17.15#set.
 * A path with a `__proto__`, `constructor`, or `prototype` segment is ignored, and the object is returned unchanged.
 *
 * @param object The object to modify.
 * @param path The path of the property to set.
 * @param value The value to set.
 * @return Returns object.
 */
function isPrototypePollutingKey(key: string): boolean {
    return key === "__proto__" || key === "constructor" || key === "prototype";
}

export function setObjectProperty<T extends object>(object: T, path: string, value: any): T {
    if (object == null) {
        return object;
    }

    const keys: string[] = path.split(".");
    if (keys.length === 0) {
        // Invalid path; do nothing.
        return object;
    }

    if (keys.some(isPrototypePollutingKey)) {
        // Unsafe path; do nothing, to prevent prototype pollution.
        return object;
    }

    let current: Record<string, any> = object;
    for (let i = 0; i < keys.length - 1; i++) {
        const key = keys[i];
        if (key == null) {
            // Unreachable.
            continue;
        }
        if (isPrototypePollutingKey(key)) {
            return object;
        }
        if (!current[key] || typeof current[key] !== "object") {
            current[key] = {};
        }
        current = current[key] as Record<string, any>;
    }

    const lastKey = keys[keys.length - 1];
    if (lastKey == null) {
        // Unreachable.
        return object;
    }

    if (isPrototypePollutingKey(lastKey)) {
        return object;
    }

    current[lastKey] = value;
    return object;
}
