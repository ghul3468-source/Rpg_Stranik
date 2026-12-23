/** Проверка минимальной валидности объекта UserState в рантайме. */
export function isValidUserState(value) {
    if (typeof value !== "object" || value === null) {
        return false;
    }
    const rec = value;
    return typeof rec.id === "number" && typeof rec.username === "string";
}
//# sourceMappingURL=state_schema.js.map