export interface Evidence {
    url: string;
    platform: string;
}

export interface Source {
    title: string;
    url: string;
}

export interface PrimaryLinks {
    website?: string;
    linkedin?: string;
    twitter?: string;
    instagram?: string;
    facebook?: string;
}

export interface Node {
    id: string;
    type: 'Person' | 'Company' | 'Entity';
    label: string;
    confidence: number;
    description?: string;
    avatar?: string;
    primaryLinks?: PrimaryLinks;
    sources?: Source[];
}

export interface Edge {
    id: string;
    source: string;
    target: string;
    relationshipType: string;
    confidence: number;
    evidence?: Evidence;
}

export type ExplorationDepth = 1 | 2 | 3;
