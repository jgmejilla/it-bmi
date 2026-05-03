<script lang="ts">
	import { onMount, onDestroy } from 'svelte';
	import maplibregl from 'maplibre-gl';
	import 'maplibre-gl/dist/maplibre-gl.css';
	import { selectedProject } from '$lib/stores';

	let mapContainer: HTMLElement;
	let map: maplibregl.Map | null = null;

	onMount(async () => {
		// UP Diliman Bounds (approx)
		const bounds: [number, number, number, number] = [
			121.053, 14.639, // Southwest
			121.083, 14.672  // Northeast
		];

		map = new maplibregl.Map({
			container: mapContainer,
			style: 'https://basemaps.cartocdn.com/gl/voyager-gl-style/style.json',
			center: [121.0685, 14.6538],
			zoom: 15.5,
			minZoom: 14.5,
			maxBounds: bounds
		});

		// Create a popup for hover, but don't add it yet
		const popup = new maplibregl.Popup({
			closeButton: false,
			closeOnClick: false,
			className: 'project-hover-popup',
			offset: 15
		});

		map.on('load', async () => {
			// Fetch data
			const [projectsRes, shapesRes] = await Promise.all([
				fetch('/api/projects'),
				fetch('/api/shapes')
			]);
			const projectsData = await projectsRes.json();
			const shapesData = await shapesRes.json();

			// Add sources
			map!.addSource('shapes', {
				type: 'geojson',
				data: shapesData
			});

			map!.addSource('projects', {
				type: 'geojson',
				data: projectsData
			});

			// Add layers
			// Building shapes
			map!.addLayer({
				id: 'building-fills',
				type: 'fill',
				source: 'shapes',
				layout: {},
				paint: {
					'fill-color': '#7B1113',
					'fill-opacity': [
						'case',
						['boolean', ['feature-state', 'hover'], false],
						0.4,
						0.1
					]
				}
			});

			map!.addLayer({
				id: 'building-borders',
				type: 'line',
				source: 'shapes',
				layout: {},
				paint: {
					'line-color': '#7B1113',
					'line-width': 2,
					'line-opacity': [
						'case',
						['boolean', ['feature-state', 'selected'], false],
						1,
						0.3
					]
				}
			});

			// Markers
			map!.addLayer({
				id: 'project-markers',
				type: 'circle',
				source: 'projects',
				paint: {
					'circle-radius': [
						'interpolate',
						['linear'],
						['zoom'],
						14, 4,
						18, 12
					],
					'circle-color': [
						'match',
						['get', 'category'],
						'Ongoing', '#014421',       // up-forest
						'Delayed', '#F3AA2C',       // up-gold
						'For termination', '#7B1113', // up-maroon
						'Terminated', '#7B1113',    // up-maroon
						'Completed', '#1e40af',     // blue-800
						'#64748b'                    // slate-500 (default)
					],
					'circle-stroke-width': 2,
					'circle-stroke-color': '#ffffff',
					'circle-opacity': 0.9
				}
			});

			// Interactivity
			let selectedShapeId: number | null = null;

			map!.on('click', 'project-markers', (e) => {
				if (!e.features?.length) return;
				const feature = e.features[0];
				const props = feature.properties;
				
				selectedProject.set({
					id: props.id,
					building_name: props.building_name,
					description: props.description,
					category: props.category,
					amount: props.amount,
					contractor: props.contractor,
					percentage: props.percentage,
					start_date: props.start_date,
					target_completion: props.target_completion,
					shape_id: props.shape_id
				});

				// Reset previous selection
				if (selectedShapeId !== null) {
					map!.setFeatureState(
						{ source: 'shapes', id: selectedShapeId },
						{ selected: false }
					);
				}

				// Highlight shape if exists
				if (props.shape_id) {
					selectedShapeId = props.shape_id;
					map!.setFeatureState(
						{ source: 'shapes', id: props.shape_id },
						{ selected: true }
					);
					
					// Center on shape
					const coordinates = (feature.geometry as any).coordinates;
					map!.flyTo({
						center: coordinates,
						zoom: 17.5,
						speed: 0.8,
						curve: 1
					});
				}
			});

			// Hover effects for buildings
			map!.on('mousemove', 'building-fills', (e) => {
				if (e.features && e.features.length > 0) {
					const featureId = e.features[0].id;
					if (featureId === undefined) return;

					if (selectedShapeId !== null && selectedShapeId !== featureId) {
						map!.setFeatureState(
							{ source: 'shapes', id: selectedShapeId },
							{ hover: false }
						);
					}
					selectedShapeId = featureId as number;
					map!.setFeatureState(
						{ source: 'shapes', id: selectedShapeId },
						{ hover: true }
					);
				}
			});

			map!.on('mouseleave', 'building-fills', () => {
				if (selectedShapeId !== null) {
					map!.setFeatureState(
						{ source: 'shapes', id: selectedShapeId },
						{ hover: false }
					);
				}
			});

			// Change cursor and show popup on marker hover
			map!.on('mouseenter', 'project-markers', (e) => {
				map!.getCanvas().style.cursor = 'pointer';

				if (e.features?.length) {
					const feature = e.features[0];
					const coordinates = (feature.geometry as any).coordinates.slice();
					const buildingName = feature.properties.building_name;

					popup.setLngLat(coordinates)
						.setHTML(`<div class="font-serif text-up-maroon font-bold p-1">${buildingName}</div>`)
						.addTo(map!);
				}
			});

			map!.on('mouseleave', 'project-markers', () => {
				map!.getCanvas().style.cursor = '';
				popup.remove();
			});
		});
	});

	onDestroy(() => {
		if (map) map.remove();
	});

	// React to selection from outside
	$effect(() => {
		if (map && $selectedProject) {
			// Logic to highlight/zoom could go here
		}
	});
</script>

<div bind:this={mapContainer} class="w-full h-full"></div>

<style>
	:global(.maplibregl-canvas) {
		outline: none;
	}
	:global(.project-hover-popup .maplibregl-popup-content) {
		border-radius: 8px;
		padding: 4px 8px;
		box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1);
		border: 1px solid #e2e8f0;
	}
</style>
