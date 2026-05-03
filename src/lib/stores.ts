import { writable } from 'svelte/store';

export interface Project {
    id: number;
    building_name: string;
    description: string;
    category: string;
    amount: string;
    contractor: string;
    percentage: string;
    start_date: string;
    target_completion: string;
    shape_id: number | null;
}

export const selectedProject = writable<Project | null>(null);
