import fs from 'fs';
import osmtogeojson from 'osmtogeojson';

async function fetchBuildings() {
    const query = `
        [out:json];
        (
          way["building"](14.64,121.05,14.67,121.08);
          relation["building"](14.64,121.05,14.67,121.08);
        );
        out body;
        >;
        out skel qt;
    `;
    const url = `https://overpass.kumi.systems/api/interpreter?data=${encodeURIComponent(query)}`;
    
    console.log('Fetching buildings from Overpass API...');
    const response = await fetch(url, {
        headers: {
            'User-Agent': 'IT-BMI-Project-UP-Diliman (contact: elijah@example.com)'
        }
    });
    const text = await response.text();
    let data;
    try {
        data = JSON.parse(text);
    } catch (e) {
        console.error('Failed to parse JSON. Response text:', text.substring(0, 500));
        throw e;
    }
    
    console.log('Converting OSM to GeoJSON...');
    const geojson = osmtogeojson(data);
    
    const outputPath = './static/buildings.json';
    fs.writeFileSync(outputPath, JSON.stringify(geojson, null, 2));
    console.log(`Buildings saved to ${outputPath}`);
}

fetchBuildings().catch(console.error);
