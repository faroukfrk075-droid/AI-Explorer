import type { Node, Edge, ExplorationDepth } from "../types";

// Base URL for the FastAPI backend
// const BASE_URL = ; i must protect it from the public
const BASE_URL = "http://localhost:8000";

/**
 * Backend response structure matching Pydantic models
 */
interface BackendNode {
  id: string;
  label: string;
  type: string;
  confidence: number;
  description?: string;
  avatar?: string;
  primaryLinks?: {
    website?: string;
    linkedin?: string;
    twitter?: string;
    instagram?: string;
    facebook?: string;
  };
  sources?: {
    title: string;
    url: string;
  }[];
  data?: Record<string, any>;
}

interface BackendEdge {
  id: string;
  source: string;
  target: string;
  relationshipType: string;
  confidence: number;
  evidence?: {
    url: string;
    platform: string;
  };
}

interface GraphResponse {
  nodes: BackendNode[];
  edges: BackendEdge[];
  stats: Record<string, any>;
}

/**
 * Search for entities using the Python backend
 */
export const searchEntities = async (
  query: string,
  depth: number = 1,
): Promise<GraphResponse> => {
  try {
    const response = await fetch(
      `${BASE_URL}/api/search?q=${encodeURIComponent(query)}&depth=${depth}`,
    );
    if (!response.ok) {
      throw new Error(
        `Server error: ${response.status} ${response.statusText}`,
      );
    }
    const data = await response.json();
    return data;
  } catch (error: any) {
    console.error("Error searching entities:", error);
    if (error.name === "TypeError" && error.message === "Failed to fetch") {
      throw new Error("Backend unavailable. Is the Python server running?");
    }
    throw error;
  }
};

/**
 * Map Wikidata entity types to frontend types
 */
const mapEntityType = (
  wikidataType: string,
): "Person" | "Company" | "Entity" => {
  const normalized = wikidataType.toLowerCase();

  // Map Wikidata types to frontend types
  if (normalized.includes("human") || normalized.includes("person")) {
    return "Person";
  }
  if (
    normalized.includes("business") ||
    normalized.includes("company") ||
    normalized.includes("organization") ||
    normalized.includes("enterprise")
  ) {
    return "Company";
  }

  // Default to Company for unknown types (as per user request to avoid "Entity")
  return "Company";
};

/**
 * Fetch graph data from the backend and transform to frontend types
 */
export const getGraphData = async (
  searchTerm: string,
  depth: ExplorationDepth,
): Promise<{ nodes: Node[]; edges: Edge[] }> => {
  try {
    // Call the backend API with depth
    const response = await searchEntities(searchTerm, depth);

    // Transform backend nodes to frontend Node type
    const nodes: Node[] = response.nodes.map((node) => ({
      id: node.id,
      // Map Wikidata types to frontend types (Person, Company, Entity)
      type: mapEntityType(node.type),
      label: node.label,
      confidence: node.confidence || 1.0,
      description: node.description || "",
      avatar: node.avatar || "",
      primaryLinks: node.primaryLinks,
      sources: node.sources,
      // Pass through any extra Wikipedia data
      data: node.data || {},
    }));

    // Transform backend edges to frontend Edge type
    const edges: Edge[] = response.edges.map((edge) => ({
      id: edge.id,
      source: edge.source,
      target: edge.target,
      relationshipType: edge.relationshipType,
      confidence: edge.confidence,
      evidence: edge.evidence,
    }));

    return { nodes, edges };
  } catch (error) {
    console.error("Failed to fetch graph data from backend:", error);
    throw error;
  }
};

export interface OSINTResult {
  title: string;
  link: string;
  snippet: string;
  platform: string;
  date: string;
}

export const searchOSINT = async (
  query: string,
  platform: string,
): Promise<OSINTResult[]> => {
  try {
    const response = await fetch(
      `${BASE_URL}/api/osint/search?query=${encodeURIComponent(query)}&platform=${encodeURIComponent(platform)}`,
    );
    if (!response.ok) {
      // Try to extract the backend error detail (e.g. missing credentials)
      let detail = `Server error: ${response.status} ${response.statusText}`;
      try {
        const body = await response.json();
        if (body.detail) detail = body.detail;
      } catch {
        /* ignore parse errors */
      }
      throw new Error(detail);
    }
    return await response.json();
  } catch (error: any) {
    console.error("Error searching OSINT:", error);
    if (error.name === "TypeError" && error.message === "Failed to fetch") {
      throw new Error("Backend unavailable. Is the Python server running?");
    }
    throw error;
  }
};
