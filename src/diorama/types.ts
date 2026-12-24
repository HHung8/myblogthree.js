export interface Links { blog: () => void; youtube: () => void; lingo: () => void; painting: () => void; coffee: () => void; fire: () => void; console: () => void }
export type ObjectId = keyof Links
export type Vec3 = [number, number, number]