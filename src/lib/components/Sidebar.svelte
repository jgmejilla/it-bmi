<script lang="ts">
	import { selectedProject } from '$lib/stores';
	import { fade, slide } from 'svelte/transition';

	function close() {
		selectedProject.set(null);
	}
</script>

{#if $selectedProject}
	<aside
		transition:slide={{ axis: 'x', duration: 400 }}
		class="fixed right-0 top-10 bottom-10 rounded-tl-xl rounded-bl-xl w-5/6 md:w-96 border-2 
		bg-white/60 border-up-maroon backdrop-blur-xl z-50 overflow-y-auto"
	>
		<div class="py-5 px-5">
			<button
				on:click={close}
				class="mb-6 text-slate-400 hover:text-up-maroon transition-colors flex items-center gap-2"
			>
				<svg xmlns="http://www.w3.org/2000/svg" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
				<span class="font-mono mt-0.4 -translate-x-1">Close</span>
			</button>

			<div class="space-y-5">
				<div class="flex items-center gap-2">
					<span class="inline-block px-3 py-1 rounded-full bg-up-maroon/10 text-up-maroon text-[10px] font-bold uppercase tracking-wider">
						{$selectedProject.category}
					</span>
				</div>
				<div class="border-b-2 pb-4 border-slate-500/50">
					<div>
						
						<h2 class="text-3xl font-serif text-up-maroon leading-tight">
							{$selectedProject.building_name}
						</h2>
					</div>

					<div>
						<p class="mt-1 text-slate-500 font-sans leading-relaxed text-sm pr-10">
							{$selectedProject.description}
						</p>
					</div>
				</div>

				



				<!-- <div class="p-4 rounded-xl bg-up-forest/5 border border-up-forest/10">
					<p class="text-slate-700 font-sans italic leading-relaxed text-sm">
						{$selectedProject.description}
					</p>
				</div> -->

				<div class="grid grid-cols-1 gap-4">
					<div class="space-y-1">
						<label class="text-[10px] font-bold uppercase tracking-widest text-slate-500">Project Budget</label>
						<p class="text-2xl font-serif text-up-maroon">{$selectedProject.amount || 'Not available'}</p>
					</div>

					<div class="space-y-1 border-slate-100">
						<label class="text-[10px] font-bold uppercase tracking-widest text-slate-500">Contractor</label>
						<p class="text-base font-sans text-slate-800 font-medium">{$selectedProject.contractor || 'Not Specified'}</p>
					</div>

					<div class="space-y-1 border-slate-100">
						<label class="text-[10px] font-bold uppercase tracking-widest text-slate-500">Project Timeline</label>
						<div class="grid grid-cols-2 gap-4 mt-2">
							<div class="bg-white p-3 rounded-lg border border-slate-100">
								<p class="text-[9px] font-bold text-slate-500 uppercase">Start Date</p>
								<p class="text-sm font-sans text-slate-800">{$selectedProject.start_date || '---'}</p>
							</div>
							<div class="bg-white p-3 rounded-lg border border-slate-100">
								<p class="text-[9px] font-bold text-slate-500 uppercase">Target Completion</p>
								<p class="text-sm font-sans text-slate-800">{$selectedProject.target_completion || '---'}</p>
							</div>
						</div>
					</div>
					{#if $selectedProject.category !== "Completed"}
					<div class="space-y-1 border-t-2 border-slate-500/50 pt-4">
						<!-- <div class="space-y-1"> -->
							
							<label class="text-[10px] font-bold uppercase tracking-widest text-slate-400">Physical Progress</label>
							{#if $selectedProject.percentage}
							<div class="flex items-center gap-4 mt-2">
								<div class="flex-1 h-3 bg-slate-100 rounded-full overflow-hidden shadow-inner">
									<div 
										class="h-full bg-up-forest transition-all duration-1000 ease-out shadow-[0_0_10px_rgba(1,68,33,0.3)]" 
										style="width: {$selectedProject.percentage || '0%'}"
									></div>
								</div>
								
									<span class="text-lg font-serif font-bold text-up-forest">{$selectedProject.percentage || 'N/A'}</span>
								
							</div>
							{:else}
							<p class="text-base font-sans text-slate-800 font-medium">No data available</p>
							{/if}
						</div>
					{/if}
				</div>
			</div>
		</div>
	</aside>
{/if}
