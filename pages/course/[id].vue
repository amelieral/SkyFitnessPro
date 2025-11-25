<template>
  <div class="course-page">
    <div v-if="loading" class="loader" />

    <p v-else-if="error" class="error-message">
      {{ error }}
    </p>

    <CourseComponent v-else-if="course" :course="course" />
  </div>
</template>

<script setup>
import { useCourses} from "~/stores/courses";
const route = useRoute();
const coursesStore = useCourses();

const course = ref(null);
const loading = ref(true);
const error = ref(null); 

onMounted(async () => {
  try {
    course.value = await coursesStore.getCourseById(route.params.id);
  } catch (e) {
    error.value = e?.message || "Ошибка загрузки курса"; 
  } finally {
    loading.value = false;
  }
});
</script>

<style scoped>
.course-page {
  min-height: 80vh;
  position: relative;
}

.loader {
  width: 40px;
  height: 40px;
  border: 4px solid #f3f3f3;
  border-top: 4px solid #3b82f6;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
}

.error-message {
  text-align: center;
  color: #ef4444;
  font-size: 1.2rem;
  margin-top: 2rem;
}

@keyframes spin {
  0% {
    transform: translate(-50%, -50%) rotate(0deg);
  }
  100% {
    transform: translate(-50%, -50%) rotate(360deg);
  }
}
</style>
