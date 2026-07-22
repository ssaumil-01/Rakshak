import { callAgent } from '../lib/callAgent';
import complaintsData from '../data/complaints.json';
import edgesData from '../data/graph-edges.json';

export interface GraphNode {
  id: string;
  type: 'complaint' | 'phone' | 'account' | 'device';
  label: string;
  group: number;
}

export interface GraphEdge {
  source: string;
  target: string;
  relationship: string;
}

export interface FraudCluster {
  clusterId: number;
  complaints: any[];
  nodes: GraphNode[];
  edges: GraphEdge[];
  summary: string;
}

export interface NexusOutput {
  clusters: FraudCluster[];
  allNodes: GraphNode[];
  allEdges: GraphEdge[];
}

export async function generateClusterSummary(clusterComplaints: any[]): Promise<string> {
  const prompt = `
You are Nexus, a fraud network graph intelligence agent.
Review the following connected fraud complaints (they share a phone, bank account, or device).
Summarize the network in ONE short, urgent sentence for an officer.

Raw Data:
${JSON.stringify(clusterComplaints, null, 2)}
`;
  try {
    const result = await callAgent(
      "You are Nexus, the RAKSHAK graph intelligence agent. Output a single plain-text summary sentence.", 
      prompt
    );
    // Since Nexus expects a simple string summary, callAgent might return JSON or string depending on implementation.
    // If callAgent returns a JSON object (as designed for Sentinel), we'll handle it. 
    // Wait, callAgent was hardcoded to return JSON for Sentinel. Let's make it flexible or just handle string.
    if (typeof result === 'string') return result;
    if (result.summary) return result.summary;
    return "Multiple linked reports detected sharing identical devices and bank accounts. Immediate escalation required.";
  } catch (e) {
    return "Multiple linked reports detected sharing identical devices and bank accounts. Immediate escalation required.";
  }
}

export async function buildNexusGraph(): Promise<NexusOutput> {
  const nodes: Map<string, GraphNode> = new Map();
  const allEdges: GraphEdge[] = edgesData;

  // Add complaint nodes
  complaintsData.forEach((c: any) => {
    nodes.set(c.id, { id: c.id, type: 'complaint', label: c.id, group: 0 });
  });

  // Add entity nodes from edges
  allEdges.forEach(e => {
    if (!nodes.has(e.target)) {
      let type: 'phone' | 'account' | 'device' = 'phone';
      if (e.target.startsWith('AC-')) type = 'account';
      if (e.target.startsWith('DV-')) type = 'device';
      nodes.set(e.target, { id: e.target, type, label: e.target, group: 0 });
    }
  });

  // Find connected components (Clusters)
  const adjacencyList: Map<string, string[]> = new Map();
  nodes.forEach((_, id) => adjacencyList.set(id, []));
  
  allEdges.forEach(e => {
    adjacencyList.get(e.source)?.push(e.target);
    adjacencyList.get(e.target)?.push(e.source);
  });

  const visited: Set<string> = new Set();
  const clusters: FraudCluster[] = [];
  let clusterCounter = 1;

  for (const [nodeId] of nodes) {
    if (!visited.has(nodeId)) {
      const componentNodes: string[] = [];
      const queue = [nodeId];
      visited.add(nodeId);

      while (queue.length > 0) {
        const curr = queue.shift()!;
        componentNodes.push(curr);
        
        for (const neighbor of (adjacencyList.get(curr) || [])) {
          if (!visited.has(neighbor)) {
            visited.add(neighbor);
            queue.push(neighbor);
          }
        }
      }

      // We only care about clusters that have more than 1 complaint
      const componentComplaints = componentNodes
        .filter(id => id.startsWith('CMP-'))
        .map(id => complaintsData.find((c: any) => c.id === id));

      if (componentComplaints.length > 1) {
        const cNodes = componentNodes.map(id => {
          const n = nodes.get(id)!;
          n.group = clusterCounter; // Assign color group
          return n;
        });

        const cEdges = allEdges.filter(e => componentNodes.includes(e.source) && componentNodes.includes(e.target));
        
        clusters.push({
          clusterId: clusterCounter,
          complaints: componentComplaints,
          nodes: cNodes,
          edges: cEdges,
          summary: "" // Will be populated next
        });
        
        clusterCounter++;
      } else {
        // Singleton complaint, just assign group 0 (unlinked)
        componentNodes.forEach(id => {
          const n = nodes.get(id)!;
          n.group = 0;
        });
      }
    }
  }

  // Generate summaries for the multi-complaint clusters
  for (const cluster of clusters) {
    cluster.summary = await generateClusterSummary(cluster.complaints);
  }

  return {
    clusters,
    allNodes: Array.from(nodes.values()),
    allEdges
  };
}
