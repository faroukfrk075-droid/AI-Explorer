import type { Meta, StoryObj } from '@storybook/react';
import { GraphCanvas } from './GraphCanvas';
import { ReactFlowProvider } from '@xyflow/react';

// Wrapper needed for React Flow context and sizing
const GraphWrapper = (Story: any) => (
    <div style={{ width: '100%', height: '500px' }}>
        <ReactFlowProvider>
            <Story />
        </ReactFlowProvider>
    </div>
);

const MOCK_NODES = [
    {
        id: '1',
        type: 'Person',
        label: 'Elon Musk',
        confidence: 1.0,
        isRoot: true,
        avatar: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/Elon_Musk_-_54820081119_%28cropped%29.jpg/500px-Elon_Musk_-_54820081119_%28cropped%29.jpg',
    },
    {
        id: '2',
        type: 'Company',
        label: 'SpaceX',
        confidence: 1.0,
        isRoot: false,
        avatar: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e3/Starbase.jpg/500px-Starbase.jpg',
    },
    {
        id: '3',
        type: 'Company',
        label: 'Tesla',
        confidence: 1.0,
        isRoot: false,
        avatar: 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/bd/Tesla_Motors.svg/500px-Tesla_Motors.svg.png',
    },
];

const MOCK_EDGES = [
    {
        id: 'e1-2',
        source: '1',
        target: '2',
        relationshipType: 'Founder',
        confidence: 0.9,
    },
    {
        id: 'e1-3',
        source: '1',
        target: '3',
        relationshipType: 'CEO',
        confidence: 0.95,
    },
];

const meta = {
    title: 'Components/GraphCanvas',
    component: GraphCanvas,
    decorators: [GraphWrapper],
    parameters: {
        layout: 'fullscreen',
    },
    args: {
        nodes: MOCK_NODES as any[],
        edges: MOCK_EDGES as any[],
        onSelectNode: (node) => console.log('Select Node:', node),
        onNodeFocus: (id) => console.log('Focus Node:', id),
        rootNodeId: '1',
    },
} satisfies Meta<typeof GraphCanvas>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
