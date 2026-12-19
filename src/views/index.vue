<script setup lang="ts">
import NavBar from "@/components/NavBar.vue";
import HeroSection from "@/components/HeroSection.vue";
import ExperienceSection from "@/components/ExperienceSection.vue";
import ProjectSection from "@/components/ProjectSection.vue";
import FooterComponent from "@/components/FooterComponent.vue";
</script>

<template>
    <div class="page-shell">
        <NavBar />
        <main>
            <HeroSection />
            <ExperienceSection />
            <ProjectSection />
        </main>
        <FooterComponent />
    </div>
</template>

<style scoped>
.page-shell {
    min-height: 100vh;
    display: flex;
    flex-direction: column;
}

main {
    flex: 1;
}
</style>
