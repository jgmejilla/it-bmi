<script lang="ts">
	import Map from '$lib/components/Map.svelte';
	import Sidebar from '$lib/components/Sidebar.svelte';
</script>

<main class="relative w-full h-screen overflow-hidden bg-slate-50">
	<!-- Sidebar placeholder -->
	<div class="absolute top-4 left-4 margin-auto z-10 bg-up-maroon px-6 py-4 rounded-2xl shadow-xl border-2 border-up-forest flex items-center">
		<h1 class="text-2xl font-serif text-white">🌻 Badyet UPD</h1>
	</div>

	<!-- Map Background -->
	<div class="absolute inset-0">
		<Map />
	</div>

	<Sidebar />
</main>
