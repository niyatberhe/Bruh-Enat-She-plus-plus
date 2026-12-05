// OWNER: Person 1. The unlock date. Change it before the demo and tell the team only out loud.
export const SECRET = { y: 2000, m: 1, d: 1 }; // Ethiopian date that opens the hidden app
export const isSecret = (e) => e.y === SECRET.y && e.m === SECRET.m && e.d === SECRET.d;
