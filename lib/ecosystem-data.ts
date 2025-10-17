export interface Entity {
  id: string
  name: string
  description: string
  sector: string
  angle: number
  radius: number
  isProject?: boolean
  isPotential?: boolean
}

export interface Connection {
  from: string
  to: string
  type: "data" | "services" | "financial" | "community"
  strength: number
}

export interface Layer {
  name: string
  radius: { inner: number; outer: number }
  height: number
  color: number
  entities: Entity[]
}

export const sectorColors = {
  core: 0x916aff,
  partner: 0xff6b35,
  healthcare: 0xff1744,
  fintech: 0x00e676,
  "home-services": 0xffd600,
  missions: 0x00bcd4,
  agriculture: 0x95e77e,
  client: 0x9c27b0,
}

export const ecosystemData = {
  layers: [
    {
      name: "NineOneSix Core",
      radius: { inner: 0, outer: 20 },
      height: 0,
      color: 0x916aff,
      entities: [
        {
          id: "hearth",
          name: "Hearth",
          description: "Business architecture & tax planning",
          sector: "core",
          angle: 0,
          radius: 0,
        },
        { id: "anvil", name: "Anvil", description: "Business OS", sector: "core", angle: 72, radius: 0.6 },
        {
          id: "crucible",
          name: "Crucible",
          description: "Networking platform",
          sector: "core",
          angle: 144,
          radius: 0.6,
        },
        {
          id: "foundry",
          name: "Foundry",
          description: "Incubator/Accelerator",
          sector: "core",
          angle: 216,
          radius: 0.6,
        },
        { id: "forge", name: "Forge", description: "Business services", sector: "core", angle: 288, radius: 0.6 },
      ],
    },
    {
      name: "Strategic Partners",
      radius: { inner: 20, outer: 30 },
      height: 10,
      color: 0xff6b35,
      entities: [
        { id: "tsg", name: "TSG", description: "Private investment firm", sector: "partner", angle: 90, radius: 0.5 },
        {
          id: "unified-missions",
          name: "Unified Missions",
          description: "Mission training & fundraising",
          sector: "partner",
          angle: 270,
          radius: 0.5,
        },
      ],
    },
    {
      name: "Industry Platforms",
      radius: { inner: 30, outer: 45 },
      height: 20,
      color: 0x666666,
      entities: [
        {
          id: "repharm",
          name: "RePharm",
          description: "Healthcare - Foundry graduate",
          sector: "healthcare",
          angle: 10,
          radius: 0.5,
        },
        {
          id: "lucepta",
          name: "Lucepta",
          description: "Healthcare - Foundry graduate",
          sector: "healthcare",
          angle: 25,
          radius: 0.5,
        },
        { id: "phs", name: "PHS", description: "Healthcare services", sector: "healthcare", angle: 40, radius: 0.5 },
        {
          id: "fintech-1",
          name: "FinTech Infrastructure",
          description: "Infrastructure for Anvil",
          sector: "fintech",
          angle: 80,
          radius: 0.5,
        },
        {
          id: "housie",
          name: "Housie",
          description: "Home services - Foundry graduate",
          sector: "home-services",
          angle: 140,
          radius: 0.5,
        },
      ],
    },
    {
      name: "Applications & Projects",
      radius: { inner: 45, outer: 60 },
      height: 30,
      color: 0x444444,
      entities: [
        { id: "ywam", name: "YWAM", description: "Mission organization", sector: "missions", angle: 200, radius: 0.5 },
        {
          id: "fulton",
          name: "Fulton",
          description: "Community initiative",
          sector: "missions",
          angle: 215,
          radius: 0.5,
        },
        {
          id: "cows-r-us",
          name: "Cows-R-Us",
          description: "Cattle farm - Community project",
          sector: "agriculture",
          angle: 290,
          radius: 0.5,
        },
        { id: "lb", name: "LB", description: "Direct client - Uses Hearth", sector: "client", angle: 320, radius: 0.5 },
      ],
    },
  ] as Layer[],
  connections: [
    { from: "hearth", to: "anvil", type: "data" as const, strength: 0.9 },
    { from: "hearth", to: "crucible", type: "data" as const, strength: 0.9 },
    { from: "hearth", to: "foundry", type: "services" as const, strength: 0.8 },
    { from: "hearth", to: "tsg", type: "financial" as const, strength: 1.0 },
    { from: "tsg", to: "foundry", type: "financial" as const, strength: 0.9 },
    { from: "foundry", to: "repharm", type: "services" as const, strength: 0.9 },
    { from: "foundry", to: "lucepta", type: "services" as const, strength: 0.9 },
    { from: "foundry", to: "housie", type: "services" as const, strength: 0.9 },
    { from: "crucible", to: "housie", type: "data" as const, strength: 0.8 },
    { from: "ywam", to: "fulton", type: "community" as const, strength: 0.9 },
    { from: "lb", to: "hearth", type: "data" as const, strength: 0.9 },
  ] as Connection[],
}
