import { RequestHandler } from "express";
import { 
  Page, 
  BacklinkConnection, 
  AddPageRequest, 
  AddPageResponse, 
  GetPagesResponse,
  GenerateBacklinksResponse 
} from "@shared/api";

// In-memory storage (in production, use a database)
let pages: Page[] = [];
let connections: BacklinkConnection[] = [];

// Generate a connection key based on keywords
function generateConnectionKey(keywords: string[]): string {
  const keywordHash = keywords.sort().join('').toLowerCase();
  return Buffer.from(keywordHash).toString('base64').slice(0, 8);
}

// Calculate resonance score based on keyword overlap
function calculateResonance(page1: Page, page2: Page): number {
  const keywords1 = new Set(page1.keywords.map(k => k.toLowerCase()));
  const keywords2 = new Set(page2.keywords.map(k => k.toLowerCase()));
  
  const intersection = new Set([...keywords1].filter(x => keywords2.has(x)));
  const union = new Set([...keywords1, ...keywords2]);
  
  // Jaccard similarity with resonance boost
  const similarity = intersection.size / union.size;
  return Math.round(similarity * 100);
}

export const handleGetPages: RequestHandler = (req, res) => {
  const totalResonance = connections.reduce((sum, conn) => sum + conn.resonanceScore, 0);
  
  const response: GetPagesResponse = {
    pages,
    connections,
    totalResonance
  };
  
  res.json(response);
};

export const handleAddPage: RequestHandler = (req, res) => {
  try {
    const { url, title, description, keywords }: AddPageRequest = req.body;
    
    // Validate input
    if (!url || !title || !keywords || keywords.length === 0) {
      return res.status(400).json({ error: "URL, title, and keywords are required" });
    }
    
    // Check if page already exists
    const existingPage = pages.find(p => p.url === url);
    if (existingPage) {
      return res.status(409).json({ error: "Page already registered" });
    }
    
    // Create new page
    const newPage: Page = {
      id: crypto.randomUUID(),
      url,
      title,
      description,
      keywords,
      addedAt: new Date().toISOString(),
      connectionKey: generateConnectionKey(keywords)
    };
    
    pages.push(newPage);
    
    // Generate connections to all existing pages
    const newConnections: BacklinkConnection[] = [];
    
    pages.forEach(existingPage => {
      if (existingPage.id !== newPage.id) {
        const resonanceScore = calculateResonance(newPage, existingPage);
        
        if (resonanceScore > 0) {
          // Bidirectional connections
          newConnections.push({
            fromPageId: newPage.id,
            toPageId: existingPage.id,
            createdAt: new Date().toISOString(),
            resonanceScore
          });
          
          newConnections.push({
            fromPageId: existingPage.id,
            toPageId: newPage.id,
            createdAt: new Date().toISOString(),
            resonanceScore
          });
        }
      }
    });
    
    connections.push(...newConnections);
    
    const response: AddPageResponse = {
      page: newPage,
      newConnections,
      message: `Page registered with ${newConnections.length / 2} resonance connections activated!`
    };
    
    res.json(response);
  } catch (error) {
    console.error("Error adding page:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

export const handleGenerateBacklinks: RequestHandler = (req, res) => {
  try {
    // Recalculate all connections with enhanced resonance
    const enhancedConnections: BacklinkConnection[] = [];
    
    for (let i = 0; i < pages.length; i++) {
      for (let j = i + 1; j < pages.length; j++) {
        const resonanceScore = calculateResonance(pages[i], pages[j]);
        
        if (resonanceScore > 0) {
          enhancedConnections.push({
            fromPageId: pages[i].id,
            toPageId: pages[j].id,
            createdAt: new Date().toISOString(),
            resonanceScore: resonanceScore + 10 // Resonance boost
          });
          
          enhancedConnections.push({
            fromPageId: pages[j].id,
            toPageId: pages[i].id,
            createdAt: new Date().toISOString(),
            resonanceScore: resonanceScore + 10 // Resonance boost
          });
        }
      }
    }
    
    const oldTotal = connections.reduce((sum, conn) => sum + conn.resonanceScore, 0);
    connections = enhancedConnections;
    const newTotal = connections.reduce((sum, conn) => sum + conn.resonanceScore, 0);
    
    const response: GenerateBacklinksResponse = {
      connections: enhancedConnections,
      resonanceBoost: newTotal - oldTotal,
      message: "Resonance field regenerated! All connections enhanced with OhmMega resonance."
    };
    
    res.json(response);
  } catch (error) {
    console.error("Error generating backlinks:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

export const handleDeletePage: RequestHandler = (req, res) => {
  try {
    const { id } = req.params;
    
    const pageIndex = pages.findIndex(p => p.id === id);
    if (pageIndex === -1) {
      return res.status(404).json({ error: "Page not found" });
    }
    
    // Remove page and all its connections
    pages.splice(pageIndex, 1);
    connections = connections.filter(conn => 
      conn.fromPageId !== id && conn.toPageId !== id
    );
    
    res.json({ message: "Page and its connections removed from the resonance field" });
  } catch (error) {
    console.error("Error deleting page:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};
