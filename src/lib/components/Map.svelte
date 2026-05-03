<script lang="ts">
	import { onMount, onDestroy } from 'svelte';
	import maplibregl from 'maplibre-gl';
	import 'maplibre-gl/dist/maplibre-gl.css';
	import { selectedProject } from '$lib/stores';

	let mapContainer: HTMLElement;
	let map: maplibregl.Map | null = null;

	onMount(async () => {
		map = new maplibregl.Map({
			container: mapContainer,
			style: 'https://basemaps.cartocdn.com/gl/voyager-gl-style/style.json', // Better style
			center: [121.0685, 14.6538],
			zoom: 15,
			antialias: true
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
					'circle-radius': 8,
					'circle-color': '#7B1113',
					'circle-stroke-width': 2,
					'circle-stroke-color': '#ffffff'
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
						zoom: 17,
						speed: 0.8,
						curve: 1
					});
				}
			});

			// Hover effects for buildings
			map!.on('mousemove', 'building-fills', (e) => {
				if (e.features!.length > 0) {
					if (selectedShapeId !== null) {
						map!.setFeatureState(
							{ source: 'shapes', id: selectedShapeId },
							{ hover: false }
						);
					}
					selectedShapeId = e.features![0].id as number;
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

			// Change cursor on hover
			map!.on('mouseenter', 'project-markers', () => {
				map!.getCanvas().style.cursor = 'pointer';
			});
			map!.on('mouseleave', 'project-markers', () => {
				map!.getCanvas().style.cursor = '';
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
</style>
