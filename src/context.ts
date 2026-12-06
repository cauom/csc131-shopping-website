// Make this function public
// This function adds a value of a key into the browser's local storage
export function setItem(key: string, value: unknown) {
    localStorage.setItem(key, JSON.stringify(value))
}

// Make this function public
// This function retrieve a value of a key from the browser's local storage
export function getItem(key: string) {
    const item = localStorage.getItem(key)
    return item ? JSON.parse(item) : undefined
}