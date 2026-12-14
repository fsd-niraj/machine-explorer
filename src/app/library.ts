export type Machine = {
  id: string; name: string; category: string; parts: string; description: string;
  principle: string; rpm: number; accent: string; status: string;
};

export const MACHINES: Machine[] = [
  { id: 'piston-engine', name: 'Piston engine', category: 'POWERTRAIN', parts: '556', description: 'Four cylinders. One carefully timed sequence turns a series of small explosions into rotation.', principle: 'Combustion → reciprocation → rotation', rpm: 2500, accent: '#e5a45c', status: 'FOUR-STROKE' },
  { id: 'gearbox', name: 'Gearbox', category: 'TRANSMISSION', parts: '272', description: 'A constant-mesh transmission changes the relationship between input speed and output torque.', principle: 'Input torque → gear ratios → output', rpm: 2400, accent: '#75b7a4', status: '5 SPEED + REVERSE' },
  { id: 'electric-motor', name: 'Electric motor', category: 'ELECTRICAL', parts: '614', description: 'A rotating magnetic field pulls the rotor around, converting electrical energy into motion.', principle: 'Magnetic field → rotor slip → torque', rpm: 1440, accent: '#83a9d8', status: 'THREE-PHASE' },
  { id: 'steam-engine', name: 'Steam engine', category: 'POWERTRAIN', parts: '195', description: 'Steam pressure pushes a piston in both directions while a valve controls the flow.', principle: 'Steam pressure → piston → flywheel', rpm: 150, accent: '#c99bce', status: 'DOUBLE-ACTING' },
  { id: 'computer', name: 'Computer', category: 'ELECTRONICS', parts: '3,187', description: 'A compact system of boards, processors, storage and fans. Follow the path of air and heat.', principle: 'Power → computation → heat', rpm: 1800, accent: '#8db6a0', status: 'DESKTOP TOWER' },
  { id: 'television', name: 'Television', category: 'DISPLAY', parts: '1,447', description: 'An LCD panel controls light from a backlight to create the image you see.', principle: 'Backlight → pixels → picture', rpm: 0, accent: '#d3b77e', status: 'LED-BACKLIT LCD' }
];
