import fs from 'fs';
import postgres from 'postgres';
import dotenv from 'dotenv';

dotenv.config();
const sql = postgres(process.env.DATABASE_URL);

async function seed() {
    const data = JSON.parse(fs.readFileSync('./design/data.json', 'utf8'));
    const buildingsGeoJSON = JSON.parse(fs.readFileSync('./static/buildings.json', 'utf8'));

    console.log('Seeding categories...');
    for (const cat of data.icons) {
        await sql`
            INSERT INTO categories (name, icon) 
            VALUES (${cat.category_name}, ${cat.icon})
            ON CONFLICT (name) DO UPDATE SET icon = EXCLUDED.icon
        `;
    }

    console.log('Seeding projects...');
    for (const marker of data.markers) {
        const m = marker.metadata;
        const lat = marker.lat ? parseFloat(marker.lat) : null;
        const long = marker.long ? parseFloat(marker.long) : null;

        await sql`
            INSERT INTO projects (
                category_icon, building_name, description, details, contractor, 
                amount, start_date, target_completion, actual_completion, percentage, location
            ) VALUES (
                ${marker.category}, 
                ${m[0]}, ${m[1]}, ${m[2]}, ${m[3]}, ${m[4]}, 
                ${m[5]}, ${m[6]}, ${m[7]}, ${m[8]},
                ${lat && long ? sql`ST_SetSRID(ST_MakePoint(${long}, ${lat}), 4326)` : null}
            )
        `;
    }

    console.log('Seeding building shapes...');
    for (const feature of buildingsGeoJSON.features) {
        if (feature.geometry.type === 'Polygon' || feature.geometry.type === 'MultiPolygon') {
            const geometry = JSON.stringify(feature.geometry);
            const name = feature.properties.name || null;
            const osm_id = parseInt(feature.id.split('/')[1]);

            await sql`
                INSERT INTO building_shapes (osm_id, name, geometry)
                VALUES (
                    ${osm_id}, 
                    ${name}, 
                    ST_Multi(ST_GeomFromGeoJSON(${geometry}))
                )
                ON CONFLICT (osm_id) DO NOTHING
            `;
        }
    }

    console.log('Seeding complete!');
    process.exit(0);
}

seed().catch(err => {
    console.error(err);
    process.exit(1);
});
