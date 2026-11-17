import type { Meta, StoryObj } from '@storybook/react';
import { Sidebar } from './Sidebar';

const meta = {
    title: 'Components/Sidebar',
    component: Sidebar,
    parameters: {
        layout: 'fullscreen',
    },
    argTypes: {
        depth: {
            control: { type: 'radio' },
            options: [1, 2, 3],
        },
        showPeople: { control: 'boolean' },
        showCompanies: { control: 'boolean' },
    },
    args: {
        setDepth: (d) => console.log('Set Depth:', d),
        setShowPeople: (v) => console.log('Show People:', v),
        setShowCompanies: (v) => console.log('Show Companies:', v),
        onResetFocus: () => console.log('Reset Focus'),
        rootNodeId: 'elon-musk',
    },
} satisfies Meta<typeof Sidebar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
    args: {
        depth: 1,
        showPeople: true,
        showCompanies: true,
    },
};
