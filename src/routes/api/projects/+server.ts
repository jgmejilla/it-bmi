import { json } from '@sveltejs/kit';
import sql from '$lib/server/db';

export async function GET() {
    const projects = await sql`
        SELECT 
            p.*,
            ST_X(p.location::geometry) as long,
            ST_Y(p.location::geometry) as lat,
            c.name as category_name
        FROM projects p
        LEFT JOIN categories c ON p.category_icon = c.icon
    `;

    const geojson = {
        type: 'FeatureCollection',
        features: projects.map(p => ({
            type: 'Feature',
            id: p.id,
            geometry: {
                type: 'Point',
                coordinates: [p.long, p.lat]
            },
            properties: {
                id: p.id,
                building_name: p.building_name,
                description: p.description,
                category: p.category_name,
                amount: p.amount,
                contractor: p.contractor,
                percentage: p.percentage,
                start_date: p.start_date,
                target_completion: p.target_completion,
                shape_id: p.shape_id
            }
        }))
    };

    return json(geojson);
}
