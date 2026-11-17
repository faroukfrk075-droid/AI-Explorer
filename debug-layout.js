
import dagre from 'dagre';
import { getTreeLayout } from './src/utils/layout.ts';

// Mock data
const nodes = [
    { id: '1', position: { x: 0, y: 0 }, data: { label: 'Root' } },
    { id: '2', position: { x: 0, y: 0 }, data: { label: 'Child' } }
];
const edges = [
    { id: 'e1-2', source: '1', target: '2' }
];

console.log('Testing Dagre Import:', dagre);

try {
    const layouted = getTreeLayout(nodes, edges);
    console.log('Layout result:', JSON.stringify(layouted, null, 2));
} catch (error) {
    console.error('Layout failed:', error);
}
