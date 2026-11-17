"""
Utilities Module
Shared utilities for validation, deduplication, and helper functions.
"""
import re
from typing import List, Set
from schemas import Node, Edge


def validate_qid(qid: str) -> bool:
    """
    Validate Wikidata Q-ID format.
    
    Args:
        qid: String to validate
        
    Returns:
        True if valid Q-ID format (Q followed by digits), False otherwise
    """
    if not qid:
        return False
    return bool(re.match(r'^Q\d+$', qid))


def deduplicate_nodes(nodes: List[Node]) -> List[Node]:
    """
    Remove duplicate nodes by ID, keeping first occurrence.
    
    Args:
        nodes: List of Node objects
        
    Returns:
        Deduplicated list of nodes
    """
    seen_ids: Set[str] = set()
    unique_nodes: List[Node] = []
    
    for node in nodes:
        if node.id not in seen_ids:
            unique_nodes.append(node)
            seen_ids.add(node.id)
    
    return unique_nodes


def deduplicate_edges(edges: List[Edge]) -> List[Edge]:
    """
    Remove duplicate edges by source+target+type combination.
    Handles bidirectional edges (A->B and B->A treated as different).
    
    Args:
        edges: List of Edge objects
        
    Returns:
        Deduplicated list of edges
    """
    seen_edges: Set[str] = set()
    unique_edges: List[Edge] = []
    
    for edge in edges:
        # Create unique key from source, target, and relationship type
        edge_key = f"{edge.source}|{edge.target}|{edge.relationshipType}"
        
        if edge_key not in seen_edges:
            unique_edges.append(edge)
            seen_edges.add(edge_key)
    
    return unique_edges


def normalize_confidence(value: float) -> float:
    """
    Normalize confidence value to valid range [0.0, 1.0] with 2 decimal places.
    
    Args:
        value: Raw confidence value
        
    Returns:
        Clamped and rounded confidence value
    """
    clamped = max(0.0, min(1.0, value))
    return round(clamped, 2)


def extract_qid_from_uri(uri: str) -> str:
    """
    Extract Q-ID from Wikidata URI.
    
    Args:
        uri: Wikidata entity URI (e.g., "http://www.wikidata.org/entity/Q317521")
        
    Returns:
        Q-ID string (e.g., "Q317521") or empty string if invalid
    """
    if not uri:
        return ""
    
    # Handle full URIs
    if "/entity/" in uri:
        parts = uri.split("/entity/")
        if len(parts) > 1:
            qid = parts[-1].split("#")[0]  # Remove any fragment
            if validate_qid(qid):
                return qid
    
    # Handle bare Q-IDs
    if validate_qid(uri):
        return uri
    
    return ""


def sanitize_entity_name(name: str) -> str:
    """
    Sanitize entity name for use as node ID.
    
    Args:
        name: Entity name
        
    Returns:
        Sanitized name (spaces replaced with underscores, special chars removed)
    """
    if not name:
        return ""
    
    # Replace spaces with underscores
    sanitized = name.replace(" ", "_")
    
    # Remove special characters (keep alphanumeric and underscores)
    sanitized = re.sub(r'[^\w\-]', '', sanitized)
    
    return sanitized
