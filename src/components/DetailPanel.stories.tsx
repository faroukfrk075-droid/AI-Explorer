import type { Meta, StoryObj } from '@storybook/react';
import { DetailPanel } from './DetailPanel';

const meta = {
    title: 'Components/DetailPanel',
    component: DetailPanel,
    parameters: {
        layout: 'fullscreen',
    },
    args: {
        onClose: () => console.log('Close Panel'),
    },
} satisfies Meta<typeof DetailPanel>;

export default meta;
type Story = StoryObj<typeof meta>;

const MOCK_NODE = {
    id: 'elon-musk',
    type: 'Person' as const,
    label: 'Elon Musk',
    description: 'Elon Reeve Musk is a businessman and entrepreneur known for his leadership of Tesla, SpaceX, and X.',
    confidence: 1.0,
    avatar: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/Elon_Musk_-_54820081119_%28cropped%29.jpg/500px-Elon_Musk_-_54820081119_%28cropped%29.jpg',
};

const MOCK_EVIDENCE = [
    {
        url: 'https://en.wikipedia.org/wiki/Elon_Musk',
        platform: 'Wikipedia',
        source: 'Wikipedia',
        snippet: 'Musk is the wealthiest person in the world, with an estimated net worth of US$232 billion.',
        relatedNodeIds: ['elon-musk']
    }
];

export const Closed: Story = {
    args: {
        isOpen: false,
        node: null,
        evidence: [],
    },
};

export const OpenWithNode: Story = {
    args: {
        isOpen: true,
        node: MOCK_NODE,
        evidence: MOCK_EVIDENCE,
    },
};
