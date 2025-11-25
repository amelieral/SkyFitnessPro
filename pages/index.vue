<template>
  <div class="content-container">
    <div class="wrapper">
      <div class="text-container">
        <h2 class="main-title">
          Начните заниматься спортом <br />и улучшите качество жизни
        </h2>
      </div>

      <div class="image-container">
        <img src="/img/message.png" alt="Измени свое тело за полгода" />
      </div>
    </div>

    <CardBox
      :courses="coursesStore.getAllCourses"
      :is-loading="coursesStore.isLoading"
      :has-error="coursesStore.hasError"
    />
  </div>
</template>

<script setup>
import { useCourses } from "~/stores/courses";
import { onMounted } from "vue";

const coursesStore = useCourses();

onMounted(async () => {
  await coursesStore.fetchCourses();
});
</script>

<style scoped>
.wrapper {
  display: flex;
  align-items: center;
  gap: 30px;
  margin-bottom: 30px;
}

.text-container {
  flex: 1;
}

.main-title {
  font-size: 60px;
  line-height: 1.2;
  margin: 0;
  font-weight: 500;
}

.image-container {
  flex: 0 0 auto;
  max-width: 300px;
}

@media (max-width: 768px) {
  .wrapper {
    flex-direction: column;
    gap: 20px;
  }
  .main-title {
    font-size: 32px;
  }
  .image-container {
    display: none;
  }
}
</style>
