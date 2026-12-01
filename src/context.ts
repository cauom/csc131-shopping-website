export function setItem(key: string, value: unknown) {
    localStorage.setItem(key, JSON.stringify(value))
}

export function getItem(key: string) {
    const item = localStorage.getItem(key)
    return item ? JSON.parse(item) : undefined
}