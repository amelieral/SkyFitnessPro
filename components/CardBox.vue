<template>
  <div class="content-container">
    <div v-if="isLoading" class="status-message">Загрузка курсов...</div>
    <div v-else-if="hasError" class="status-message error">
      {{ hasError }}
    </div>
    <div v-else-if="!courses || courses.length === 0" class="status-message">
      Курсов пока нет
    </div>
    <div v-else class="cards-grid">
      <CourseCard
        v-for="course in courses"
        :key="course._id"
        :course="course"
        :is-profile-page="isProfilePage"
      />
    </div>
  </div>
</template>

<script setup>
defineProps({
  courses: { type: Array, required: true },
  isLoading: Boolean,
  hasError: [String, Boolean],
  isProfilePage: Boolean,
});
</script>

<style scoped>
.content-container {
  width: 100%;
  margin-top: 20px;
}

.cards-grid {
  display: grid;
  gap: 40px;
  grid-template-columns: repeat(3, 360px); 
  justify-content: center;
}

.cards-grid::after {
  content: "";
  grid-column: 2;
}

@media (max-width: 1200px) {
  .cards-grid {
    grid-template-columns: repeat(2, 360px);
  }
}

@media (max-width: 768px) {
  .cards-grid {
    grid-template-columns: 1fr;
    max-width: 360px;
    margin: 0 auto;
    gap: 22px;
  }
}

.status-message {
  text-align: center;
  padding: 2rem 1rem;
  font-size: 1.2rem;
  opacity: 0.8;
}

.error {
  color: #ff4d4d;
  font-weight: 600;
}

.fade-in {
  animation: fadeIn 0.35s ease-out;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(8px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>
