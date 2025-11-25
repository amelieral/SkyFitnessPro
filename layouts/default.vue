<template>
  <div class="layout">
    <header v-if="!isAuthPage" class="header">
      <div class="header-content">
        <div class="left-section" @click="goToHome">
          <img src="/img/logo.png" alt="Логотип" class="logo" />
          <span class="logo-text">Онлайн-тренировки для занятий дома</span>
        </div>

        <div v-if="currentUser" class="user-section">
          <button class="user-dropdown" @click="showDropdown = !showDropdown">
            <img
              class="desktop-icon"
              src="~/assets/img/icon/Profile-desktop.svg"
            />
            <span class="desktop-name">{{ userDisplayName }}</span>
            <img
              src="~/assets/img/icon/Profile-desktop.svg"
              class="mobile-icon"
              alt="Профиль"
            />
            <svg class="dropdown-icon" viewBox="0 0 10 6" fill="currentColor">
              <path d="M0 0l5 5 5-5" />
            </svg>
          </button>

          <div v-if="showDropdown" class="dropdown-menu">
            <div class="dropdown-content">
              <p>{{ userDisplayName }}</p>
              <p>{{ currentUser.user.email }}</p>
              <button class="custom-btn" @click="goToProfile">
                Мой профиль
              </button>
              <button class="custom-btn-exit" @click="handleLogout">
                Выйти
              </button>
            </div>
          </div>
        </div>

        <button v-else class="custom-btn" @click="showModal = true">
          Войти
        </button>
      </div>
    </header>

    <main class="container">
      <div class="content-wrapper">
        <slot />
      </div>

      <button
        v-show="showScrollButton"
        class="scroll-top"
        aria-label="Вернуться наверх"
        @click="scrollToTop"
      >
        <span class="text">Наверх</span>
        <svg width="20" height="20" viewBox="0 0 24 24">
          <path
            fill="currentColor"
            d="M4 12l1.41 1.41L11 7.83V16h2V7.83l5.59 5.59L19.6 12l-8-8-8 8z"
          />
        </svg>
      </button>
    </main>

    <footer v-if="!isAuthPage">
    </footer>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, nextTick } from "vue";
import { useUser } from "@/stores/userStore";
import { useRoute, useRouter } from "vue-router";

const route = useRoute();
const router = useRouter();
const userStore = useUser();

const showModal = ref(false);
const showDropdown = ref(false);

const isAuthPage = computed(
  () => route.path.startsWith("/auth") || route.path.startsWith("/reg")
);

const currentUser = computed(() => userStore.currentUser);

const userDisplayName = computed(() => {
  if (!currentUser.value?.user) return "";
  const emailParts = currentUser.value.user.email.split("@");
  return emailParts[0].replace(/\./g, " ");
});

const handleLogout = () => {
  userStore.logout();
  showDropdown.value = false;
};

const goToProfile = () => {
  showDropdown.value = false;
  router.push("/userpage");
};

const goToHome = () => {
  router.push("/");
};

const showScrollButton = ref(false);
const handleScroll = () => {
  showScrollButton.value = window.scrollY > 100;
};
const scrollToTop = () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
};

const initUser = async () => {
  const token = localStorage.getItem("fitnessToken");
  if (token && !userStore.currentUser) {
    userStore.token = token;
    await userStore.fetchUserData();
  }
};

onMounted(async () => {
  window.addEventListener("scroll", handleScroll);
  await nextTick();
  initUser();
});

onUnmounted(() => {
  window.removeEventListener("scroll", handleScroll);
});
</script>

<style scoped>
.layout {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}


.header {
  background: #fff;
  padding: 15px 20px;
  position: static; 
  z-index: 1000;

}

.header-content {
  max-width: 1160px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: auto;
}

.left-section {
  display: flex;
  flex-direction: column; 
  align-items: flex-start;
  gap: 4px;
  cursor: pointer;
}

.logo {
  display: block;
  max-height: 40px;
  padding-bottom: 15px;
}

.logo-text {
  font-size: 18px;
  color: #999;
  font-weight: 400;
}

.user-section {
  position: relative;
}

.user-dropdown {
  display: flex;
  align-items: center;
  gap: 8px;
  background: none;
  border: none;
  cursor: pointer;
  padding: 8px 12px;
  border-radius: 6px;
  transition: background-color 0.3s;
}

.user-dropdown:hover {
  background-color: #f5f5f5;
}

.desktop-icon,
.mobile-icon {
  width: 24px;
  height: 24px;
}

.dropdown-icon {
  width: 12px;
  height: 12px;
  color: #666;
}

.dropdown-menu {
  position: absolute;
  top: 100%;
  right: 0;
  background: white;
  border-radius: 8px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
  min-width: 200px;
  z-index: 1001;
  margin-top: 5px;
}

.dropdown-content {
  padding: 15px;
}

.dropdown-content p {
  margin: 0 0 10px 0;
  color: #333;
}

.dropdown-content p:first-child {
  font-weight: 600;
}

.dropdown-content p:last-child {
  color: #666;
  font-size: 14px;
}

.custom-btn {
  background: #bcec30;
  color: #000;
  border: none;
  padding: 10px 20px;
  border-radius: 25px;
  width: 103px;
  height: 52px;
  cursor: pointer;
  font-weight: 500;
  font-size: 18px;
  transition: background-color 0.3s;
}

.custom-btn:hover {
  background: #a9d82a;
}

.custom-btn-exit {
  background: #ff4757;
  color: white;
  border: none;
  padding: 10px 20px;
  border-radius: 25px;
  cursor: pointer;
  font-weight: 500;
  width: 100%;
  margin-top: 10px;
  transition: background-color 0.3s;
}

.custom-btn-exit:hover {
  background: #ff3742;
}

main {
  flex: 1;
}

.container {
  width: 100%;
  margin: 0 auto;
  position: relative;
}

.content-wrapper {
  max-width: 1160px;
  margin: 0 auto;
  padding: 20px 0;
}

.scroll-top {
  position: fixed;
  bottom: 40px;
  left: 50%;
  transform: translateX(-50%);
  background: #bcec30;
  color: #000;
  border: none;
  border-radius: 30px;
  padding: 12px 25px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
  z-index: 1000;
  width: 127px;
  height: 52px;
  font-size: 18px;
}

.scroll-top:hover {
  background: #a9d82a;
  transform: translateX(-50%) translateY(-2px); 
}

@media (max-width: 1160px) {
  .header-content,
  .content-wrapper {
    padding: 0 20px;
  }
}

@media (max-width: 768px) {
  .header {
    padding: 0 15px;
  }

  .header-content {
    height: 60px;
  }

  .logo-text {
    display: none;
  }

  .desktop-name {
    display: none;
  }

  .scroll-top {
    padding: 8px 15px;
    border-radius: 25px;
    font-size: 16px;
    width: 120px;
    height: 48px;
    right: 20px;
    bottom: 20px;
  }

  .scroll-top svg {
    width: 16px;
    height: 16px;
  }
}

@media (max-width: 480px) {
  .header {
    padding: 0 10px;
  }

  .custom-btn {
    padding: 8px 16px;
    font-size: 14px;
  }
}
</style>
