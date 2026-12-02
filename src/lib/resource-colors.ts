import type { Resource } from './types';

/** One colour per resource, shared by the resource icons and the in-game shortage chips. */
export const RESOURCE_COLOR: Record<Resource, string> = {
	food: '#E0705A',
	wood: '#6FBF73',
	gold: '#F2C84B',
	stone: '#AEB6C2'
};
