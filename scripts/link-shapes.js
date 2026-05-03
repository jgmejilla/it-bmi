import postgres from 'postgres';

const sql = postgres('postgres://elijah:a@localhost:5432/itbmi');

async function linkShapes() {
    console.log('Linking projects to building shapes...');

    // 1. Exact intersection
    const intersectResult = await sql`
        UPDATE projects p
        SET shape_id = s.id
        FROM building_shapes s
        WHERE p.shape_id IS NULL 
          AND p.location IS NOT NULL
          AND ST_Intersects(p.location, s.geometry)
    `;
    console.log(`Linked via intersection: ${intersectResult.count} projects`);

    // 2. Nearest neighbor within 50m
    const nearestResult = await sql`
        UPDATE projects p
        SET shape_id = s.shape_id
        FROM (
            SELECT DISTINCT ON (p.id) p.id as project_id, s.id as shape_id
            FROM projects p, building_shapes s
            WHERE p.shape_id IS NULL 
              AND p.location IS NOT NULL
              AND ST_DWithin(p.location, s.geometry, 0.0005) -- ~50m in degrees approx
            ORDER BY p.id, ST_Distance(p.location, s.geometry)
        ) s
        WHERE p.id = s.project_id
    `;
    console.log(`Linked via proximity: ${nearestResult.count} projects`);

    process.exit(0);
}

linkShapes().catch(err => {
    console.error(err);
    process.exit(1);
});
