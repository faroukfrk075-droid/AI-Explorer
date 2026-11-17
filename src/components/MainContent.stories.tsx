import type { Meta, StoryObj } from '@storybook/react';
import { MainContent } from './MainContent';

const meta = {
    title: 'Components/MainContent',
    component: MainContent,
    parameters: {
        layout: 'fullscreen',
    },
} satisfies Meta<typeof MainContent>;

export default meta;
type Story = StoryObj<typeof meta>;

// Story: Loading State
export const Loading: Story = {
    args: {
        isLoading: true,
        hasData: false,
        children: null,
    },
};

// Story: Empty State (No Data)
export const Empty: Story = {
    args: {
        isLoading: false,
        hasData: false,
        children: null,
    },
};

// Story: With Content
export const WithContent: Story = {
    args: {
        isLoading: false,
        hasData: true,
        children: <div className="p-10 text-white text-center">Graph Visualization Content Here</div>,
    },
};
