const STORAGE_KEY = "leaflet_events"

export const loadEvents = () => {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if(!raw) return [];
        const parsed = JSON.parse(raw);
        if(!Array.isArray(parsed)) return [];

        return parsed
        .filter((e) => e && typeof e === "object")
        .map((e) => ({
            id: String(e.id ?? ""),
            title: String(e.title ?? ""),
            startDate: String(e.startDate ?? ""),
            endDate: String(e.endDate ?? ""),
            lng: Number(e.lng),
            lat: Number(e.lat),
            createdAt: String(e.createdAt ?? "")
        }))
        .filter((e)=>(e.id && e.title && Number.isFinite(e.lng) &&  Number.isFinite(e.lat)))

    } catch {
        return []
    }

}

export const saveEvents = (events) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringifyevents);
}

export const clearEvents = () => {
    localStorage.removeItem(STORAGE_KEY);
}