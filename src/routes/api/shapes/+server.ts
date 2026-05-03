import { json } from '@sveltejs/kit';
import sql from '$lib/server/db';

export async function GET() {
    const shapes = await sql`
        SELECT 
            id,
            name,
            ST_AsGeoJSON(geometry)::json as geojson
        FROM building_shapes
        WHERE id IN (SELECT DISTINCT shape_id FROM projects WHERE shape_id IS NOT NULL)
    `;

    const geojson = {
        type: 'FeatureCollection',
        features: shapes.map(s => ({
            type: 'Feature',
            id: s.id,
            geometry: s.geojson,
            properties: {
                id: s.id,
                name: s.name
            }
        }))
    };

    return json(geojson);
}
