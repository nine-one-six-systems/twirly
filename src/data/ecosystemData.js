// Default ecosystem data
export const defaultEcosystemData = {
    layers: [
        {
            name: 'NineOneSix Core',
            radius: { inner: 0, outer: 20 },
            height: 20,
            color: 0x916AFF,
            entities: [
                { id: 'hearth', name: 'Hearth', description: 'Business architecture & tax planning', sector: 'core', angle: 0, radius: 0 },
                { id: 'anvil', name: 'Anvil', description: 'Business OS', sector: 'core', angle: 72, radius: 0.6 },
                { id: 'crucible', name: 'Crucible', description: 'Networking platform', sector: 'core', angle: 144, radius: 0.6 },
                { id: 'foundry', name: 'Foundry', description: 'Incubator/Accelerator', sector: 'core', angle: 216, radius: 0.6 },
                { id: 'forge', name: 'Forge', description: 'Business services', sector: 'core', angle: 288, radius: 0.6 }
            ]
        },
        {
            name: 'Strategic Partners',
            radius: { inner: 20, outer: 30 },
            height: 30,
            color: 0x4FC3F7,
            entities: [
                { id: 'tsg', name: 'TSG', description: 'Private investment firm', sector: 'partner', angle: 90, radius: 0.5 },
                { id: 'unified-missions', name: 'Unified Missions', description: 'Mission training & fundraising', sector: 'partner', angle: 270, radius: 0.5 }
            ]
        },
        // ... More layers (I'll keep it shorter for this example)
    ],
    connections: [
        // Core mesh
        { from: 'hearth', to: 'anvil', type: 'data', strength: 0.9 },
        { from: 'hearth', to: 'crucible', type: 'data', strength: 0.9 },
        { from: 'hearth', to: 'foundry', type: 'services', strength: 0.8 },
        { from: 'hearth', to: 'forge', type: 'services', strength: 0.8 },
        // ... More connections
    ]
};

export const sectorColors = {
    core: 0x916AFF,        // Purple - Core Infrastructure
    partner: 0xFF6B35,     // Orange - Strategic Partners  
    healthcare: 0xFF1744,  // Red - Healthcare
    fintech: 0x00E676,     // Green - FinTech
    'home-services': 0xFFD600, // Yellow - Home Services
    missions: 0x00BCD4,    // Cyan - Non-Profit
    agriculture: 0x8BC34A, // Light Green - Agriculture
    client: 0x9C27B0      // Magenta - Clients
};
