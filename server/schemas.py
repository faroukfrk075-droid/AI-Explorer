from pydantic import BaseModel
from typing import List, Optional, Dict, Any


class Source(BaseModel):
    title: str
    url: str

class PrimaryLinks(BaseModel):
    website: Optional[str] = None
    linkedin: Optional[str] = None
    twitter: Optional[str] = None
    instagram: Optional[str] = None
    facebook: Optional[str] = None

# Matches TypeScript 'Node' interface
class Node(BaseModel):
    id: str
    label: str
    type: str  # "Person" or "Company"
    confidence: float = 1.0
    description: Optional[str] = None
    avatar: Optional[str] = None
    primaryLinks: Optional[PrimaryLinks] = None
    sources: Optional[List[Source]] = None
    data: Dict[str, Any] = {}


# Matches TypeScript 'Edge' interface
class Edge(BaseModel):
    id: str
    source: str
    target: str
    relationshipType: str  # This is 'label' in the task but TypeScript uses 'relationshipType'
    confidence: float = 1.0
    evidence: Optional[Dict[str, Any]] = None


class OSINTResult(BaseModel):
    Title: str
    Link: str
    Snippet: str
    Platform: str
    Date: Optional[str] = None


class GraphResponse(BaseModel):
    nodes: List[Node]
    edges: List[Edge]
    stats: Dict[str, Any]
