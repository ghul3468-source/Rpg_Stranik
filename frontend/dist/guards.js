export function isApiResponse(value) {
    return typeof value === "object" && value !== null;
}
export function isUserState(value) {
    if (typeof value !== "object" || value === null) {
        return false;
    }
    const rec = value;
    return typeof rec.id === "number" && typeof rec.username === "string";
}
export function isQuestContract(value) {
    if (typeof value !== "object" || value === null) {
        return false;
    }
    const rec = value;
    return (typeof rec.id === "string"
        && typeof rec.title === "string"
        && typeof rec.completed === "boolean");
}
//# sourceMappingURL=guards.js.map