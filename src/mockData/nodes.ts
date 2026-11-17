import type { Node, Edge } from '../types';

export const MOCK_NODES: Node[] = [
    {
        id: 'elon-1',
        type: 'Person',
        label: 'Elon Musk',
        confidence: 0.99,
        description: 'Technology entrepreneur and investor. Founder, CEO, and Chief Engineer at SpaceX.',
        avatar: 'https://upload.wikimedia.org/wikipedia/commons/3/34/Elon_Musk_Royal_Society_%28crop2%29.jpg'
    },
    {
        id: 'tesla-1',
        type: 'Company',
        label: 'Tesla',
        confidence: 0.98,
        description: 'Electric vehicle and clean energy company.',
        avatar: 'https://upload.wikimedia.org/wikipedia/commons/e/e8/Tesla_logo.png'
    },
    {
        id: 'spacex-1',
        type: 'Company',
        label: 'SpaceX',
        confidence: 0.98,
        description: 'Spacecraft manufacturer, launch service provider, and satellite communications company.',
        avatar: 'https://commons.wikimedia.org/wiki/File:SpaceX_Logo_Black.png'
    },
    {
        id: 'neuralink-1',
        type: 'Company',
        label: 'Neuralink',
        confidence: 0.95,
        description: 'Neurotechnology company that develops implantable brain–computer interfaces.',
        avatar: 'https://upload.wikimedia.org/wikipedia/commons/2/2b/Neuralink_logo.jpg'
    },
    {
        id: 'x-1',
        type: 'Company',
        label: 'X',
        confidence: 0.97,
        description: 'Social media company, formerly known as Twitter.',
        avatar: 'https://upload.wikimedia.org/wikipedia/commons/c/ce/X_logo_2023.svg'
    },
    {
    id: 'kimbal-1',
    label: 'Kimbal Musk',
    type: 'Person',
    avatar: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c4/Kimbal_Musk_2013.jpg/440px-Kimbal_Musk_2013.jpg',
    description: 'Entrepreneur and Tesla/SpaceX board member. Co-founded Zip2 with Elon.',
    confidence: 0.99
  },
  {
    id: 'shotwell-1',
    label: 'Gwynne Shotwell',
    type: 'Person',
    avatar: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/85/Gwynne_Shotwell_July_2018.jpg/440px-Gwynne_Shotwell_July_2018.jpg',
    description: 'President and COO of SpaceX. Responsible for day-to-day operations and growth.',
    confidence: 0.95
  },
  {
    id: 'boring-1',
    label: 'The Boring Co.',
    type: 'Company',
    avatar: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0c/The_Boring_Company_Logo.svg/500px-The_Boring_Company_Logo.svg.png',
    description: 'Infrastructure and tunnel construction services founded by Musk.',
    confidence: 0.90
  },
  {
    id: 'starbase-1',
    label: 'Starbase',
    type: 'Company',
    avatar: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d1/Starbase_sign.jpg/800px-Starbase_sign.jpg',
    description: 'SpaceX launch site and production facility in Boca Chica, Texas.',
    confidence: 0.95
  }
];

export const MOCK_EDGES: Edge[] = [
    {
        id: 'edge-1',
        source: 'elon-1',
        target: 'tesla-1',
        relationshipType: 'CEO & Product Architect',
        confidence: 0.99
    },
    {
        id: 'edge-2',
        source: 'elon-1',
        target: 'spacex-1',
        relationshipType: 'Founder, CEO & Chief Engineer',
        confidence: 0.99
    },
    {
        id: 'edge-3',
        source: 'elon-1',
        target: 'neuralink-1',
        relationshipType: 'Founder',
        confidence: 0.95
    },
    {
        id: 'edge-4',
        source: 'elon-1',
        target: 'x-1',
        relationshipType: 'Owner & CTO',
        confidence: 0.97
    },
    { id: 'e-kimbal-tesla', source: 'kimbal-1', target: 'tesla-1', relationshipType: 'Board Member', confidence: 0.95 },
    { id: 'e-kimbal-elon', source: 'kimbal-1', target: 'elon-1', relationshipType: 'Brother', confidence: 0.99 },
    { id: 'e-shotwell-spacex', source: 'shotwell-1', target: 'spacex-1', relationshipType: 'President & COO', confidence: 0.95 },
    { id: 'e-boring-elon', source: 'elon-1', target: 'boring-1', relationshipType: 'Founder', confidence: 0.99 },
    { id: 'e-boring-spacex', source: 'spacex-1', target: 'boring-1', relationshipType: 'Spin-off', confidence: 0.95 },
    { id: 'e-shotwell-starbase', source: 'shotwell-1', target: 'starbase-1', relationshipType: 'Oversight', confidence: 0.90 }
];
// Keeping legacy export for compatibility if needed (but API uses new ones)
export const MOCK_NODE = MOCK_NODES[0];
