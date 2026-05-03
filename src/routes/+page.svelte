<script>
    import { goto } from '$app/navigation';
</script>

<div class="w-full bg-gradient-to-b from-slate-100/20 to-up-maroon/15">
    <div class="text-md sm:text-lg min-h-screen mx-auto w-5/6 lg:w-1/2 px-4 sm:px-24 py-24">
        <article class="mb-12">
            <header class="mb-12">
                <h1 class="text-5xl md:text-6xl font-serif text-up-maroon">Hanggang saan aabot ang badyet mo?</h1>
            </header>
            
            <div class="space-y-5 text-lg font-sans text-slate-700 leading-relaxed">
                <p>
                    We've created an interactive map to visualize the different infrastructure projects within the university.
                    You'll be able to see which projects are ongoing, completed, and suspended.
                </p>
                <!-- More paragraphs -->
            </div>
        </article>
        <button onclick={() => goto('/map')} class="block mx-auto max-w-5/6 w-96 py-4 bg-up-maroon rounded-full font-serif text-white mb-5
        hover:bg-up-maroon/80">View the Map</button>
        <button class="block mx-auto max-w-5/6 w-96 py-4 border-2 border-up-maroon bg-white/40 rounded-full font-serif text-up-maroon
        hover:underline hover:bg-gray-200/70">About Us</button>
    </div>
</div>