<template>
  <q-layout view="lHh Lpr lFf" class="bg-slate-50">
    <!-- แถบด้านบนสาธารณะ -->
    <q-header bordered class="bg-white text-slate-900">
      <q-toolbar class="q-px-md q-py-xs" style="min-height: 64px; max-width: 1180px; margin: 0 auto">
        <router-link to="/bookmarks" class="row items-center no-wrap text-decoration-none">
          <div class="logo-badge flex flex-center q-mr-sm">
            <q-icon name="bookmark" color="white" size="20px" />
          </div>
          <span class="text-h6 text-weight-bolder text-slate-900">LinkBox</span>
        </router-link>

        <q-space />

        <!-- ปุ่มมุมขวาบนปรับตามสถานะ Login -->
        <q-btn
          v-if="authStore.isAuthenticated"
          unelevated
          no-caps
          color="indigo-7"
          icon="dashboard"
          label="จัดการคลังลิงก์ของฉัน"
          to="/bookmarks"
          class="rounded-btn"
        />
        <q-btn
          v-else
          unelevated
          no-caps
          color="indigo-7"
          icon="login"
          label="สร้าง LinkBox ของคุณ (เข้าสู่ระบบ / สมัครสมาชิก)"
          to="/login"
          class="rounded-btn"
        />
      </q-toolbar>
    </q-header>

    <q-page-container>
      <q-page class="q-pa-md q-pa-lg-xl">
        <div class="content-wrapper">
          <!-- ส่วนโปรไฟล์เจ้าของ Portfolio -->
          <q-card flat class="profile-banner q-pa-lg q-mb-xl text-center">
            <q-avatar size="68px" color="indigo-7" text-color="white" class="text-h5 text-weight-bold q-mb-sm">
              {{ targetUsername.charAt(0).toUpperCase() }}
            </q-avatar>
            <div class="text-h5 text-weight-bold">@{{ targetUsername }}</div>
            <div class="text-body2 text-grey-6 q-mt-xs">{{ bioText }}</div>

            <!-- ตัวกรองหมวดหมู่สำหรับผู้เข้าชม -->
            <div v-if="availableCategories.length > 1" class="row justify-center q-gutter-xs q-mt-md">
              <q-chip
                clickable
                :color="selectedCategory === 'ALL' ? 'indigo-7' : 'grey-2'"
                :text-color="selectedCategory === 'ALL' ? 'white' : 'grey-8'"
                class="text-weight-bold"
                @click="selectedCategory = 'ALL'"
              >
                ทั้งหมด ({{ userBookmarks.length }})
              </q-chip>
              <q-chip
                v-for="cat in availableCategories"
                :key="cat"
                clickable
                :color="selectedCategory === cat ? 'indigo-7' : 'grey-2'"
                :text-color="selectedCategory === cat ? 'white' : 'grey-8'"
                class="text-weight-bold"
                @click="selectedCategory = cat"
              >
                {{ cat }}
              </q-chip>
            </div>
          </q-card>

          <!-- กรณีไม่มีรายการ -->
          <div v-if="displayedBookmarks.length === 0" class="empty-box text-center q-pa-xl">
            <q-icon name="folder_off" size="48px" color="grey-5" class="q-mb-sm" />
            <div class="text-subtitle1 text-weight-bold">ไม่พบรายการลิงก์ในหน้านี้</div>
            <p class="text-caption text-grey-6 q-mb-none">
              ผู้ใช้อาจยังไม่ได้เพิ่มลิงก์ในเบราว์เซอร์นี้
            </p>
          </div>

          <!-- ตารางการ์ดผลงาน / ลิงก์แนะนำ -->
          <div v-else class="row q-col-gutter-lg">
            <div
              v-for="item in displayedBookmarks"
              :key="item.id"
              class="col-12 col-sm-6 col-lg-4"
            >
              <q-card flat class="minimal-card column justify-between full-height">
                <div>
                  <a
                    :href="formatUrl(item.url)"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="preview-link block relative-position"
                    :style="!item.coverImage ? { background: getBrandCover(item.url).gradient } : {}"
                  >
                    <img
                      v-if="item.coverImage"
                      :src="item.coverImage"
                      :alt="item.title"
                      class="custom-cover-img"
                      :style="{
                        objectPosition: `${item.coverX ?? 50}% ${item.coverY ?? 25}%`,
                        transform: `scale(${item.coverZoom ?? 1})`,
                        transformOrigin: `${item.coverX ?? 50}% ${item.coverY ?? 25}%`
                      }"
                    />

                    <template v-else>
                      <div class="cover-glow-circle" />
                      <div class="cover-content flex flex-center column full-height relative-position">
                        <div
                          class="brand-logo-box flex flex-center q-mb-sm"
                          :style="{ backgroundColor: getBrandCover(item.url).badgeBg }"
                        >
                          <svg
                            v-if="getBrandCover(item.url).key === 'youtube'"
                            viewBox="0 0 24 24"
                            width="34"
                            height="34"
                            fill="#FF0000"
                          >
                            <path
                              d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"
                            />
                          </svg>
                          <svg
                            v-else-if="getBrandCover(item.url).key === 'canva'"
                            viewBox="0 0 24 24"
                            width="36"
                            height="36"
                          >
                            <circle cx="12" cy="12" r="11" fill="#00C4CC" />
                            <text
                              x="12"
                              y="15"
                              text-anchor="middle"
                              fill="#ffffff"
                              font-family="Georgia, serif"
                              font-style="italic"
                              font-weight="bold"
                              font-size="8.2"
                            >
                              Canva
                            </text>
                          </svg>
                          <img
                            v-else
                            :src="getFaviconUrl(item.url)"
                            :alt="getBrandCover(item.url).label"
                            class="cover-favicon"
                          />
                        </div>
                        <div
                          class="cover-brand-title"
                          :style="{ color: getBrandCover(item.url).textColor }"
                        >
                          {{ getBrandCover(item.url).label }}
                        </div>
                        <div
                          class="cover-domain-sub"
                          :style="{ color: getBrandCover(item.url).subColor }"
                        >
                          {{ getCleanDomain(item.url) }}
                        </div>
                      </div>
                    </template>

                    <span v-if="item.category" class="floating-category">
                      {{ item.category }}
                    </span>
                  </a>

                  <q-card-section class="q-pa-md">
                    <div class="row items-center no-wrap q-mb-xs">
                      <img
                        :src="getFaviconUrl(item.url)"
                        alt="favicon"
                        class="mini-favicon q-mr-sm"
                      />
                      <div class="text-subtitle1 text-weight-bold ellipsis">
                        {{ item.title }}
                      </div>
                    </div>

                    <div class="text-caption text-grey-6 ellipsis q-mb-sm">
                      {{ getCleanDomain(item.url) }}
                    </div>

                    <p class="desc-text text-body2 text-grey-7 q-mb-none">
                      {{ item.description || 'คลิกปุ่มด้านล่างเพื่อเข้าชมเว็บไซต์' }}
                    </p>
                  </q-card-section>
                </div>

                <div class="q-px-md q-pb-md">
                  <q-btn
                    unelevated
                    no-caps
                    color="indigo-7"
                    icon-right="open_in_new"
                    label="เข้าชมเว็บไซต์"
                    :href="formatUrl(item.url)"
                    target="_blank"
                    class="full-width rounded-btn text-weight-bold"
                  />
                </div>
              </q-card>
            </div>
          </div>
        </div>
      </q-page>
    </q-page-container>
  </q-layout>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useAuthStore } from '../stores/authStore'
import { useBookmarkStore } from '../stores/bookmarkStore'

const route = useRoute()
const authStore = useAuthStore()
const bookmarkStore = useBookmarkStore()

const targetUsername = computed(() => String(route.params.username || 'user'))
const bioText = computed(() =>
  route.query.bio ? String(route.query.bio) : 'รวมเว็บไซต์ผลงานและลิงก์แนะนำของฉัน'
)

const userBookmarks = ref([])
const selectedCategory = ref('ALL')

onMounted(() => {
  userBookmarks.value = bookmarkStore.getBookmarksByUsername(targetUsername.value)
  if (route.query.category) {
    selectedCategory.value = String(route.query.category)
  }
})

const availableCategories = computed(() => {
  const set = new Set()
  userBookmarks.value.forEach((b) => {
    if (b.category && b.category.trim()) set.add(b.category.trim())
  })
  return Array.from(set)
})

const displayedBookmarks = computed(() => {
  if (selectedCategory.value === 'ALL') return userBookmarks.value
  return userBookmarks.value.filter((b) => b.category === selectedCategory.value)
})

const formatUrl = (url) => {
  if (!url) return '#'
  return /^https?:\/\//i.test(url) ? url : `https://${url}`
}

const getCleanDomain = (url) => {
  try {
    const u = new URL(formatUrl(url))
    return u.hostname.replace(/^www\./, '')
  } catch {
    return url
  }
}

const getFaviconUrl = (url) => {
  const domain = getCleanDomain(url)
  return `https://www.google.com/s2/favicons?domain=${domain}&sz=128`
}

const getBrandCover = (url) => {
  const domain = getCleanDomain(url).toLowerCase()
  if (domain.includes('youtube.com') || domain.includes('youtu.be')) {
    return {
      key: 'youtube',
      label: 'YouTube',
      gradient: 'linear-gradient(135deg, #991b1b 0%, #dc2626 55%, #18181b 100%)',
      badgeBg: '#ffffff',
      textColor: '#ffffff',
      subColor: 'rgba(255, 255, 255, 0.78)'
    }
  }
  if (domain.includes('canva.')) {
    return {
      key: 'canva',
      label: 'Canva',
      gradient: 'linear-gradient(135deg, #00c4cc 0%, #5a32fa 55%, #7d2ae8 100%)',
      badgeBg: '#ffffff',
      textColor: '#ffffff',
      subColor: 'rgba(255, 255, 255, 0.85)'
    }
  }
  const rawName = domain.split('.')[0] || 'Website'
  const formattedName = rawName.charAt(0).toUpperCase() + rawName.slice(1)
  return {
    key: 'default',
    label: formattedName,
    gradient: 'linear-gradient(135deg, #eef2ff 0%, #e0e7ff 55%, #c7d2fe 100%)',
    badgeBg: '#ffffff',
    textColor: '#1e1b4b',
    subColor: '#4338ca'
  }
}
</script>

<style scoped>
.bg-slate-50 {
  background-color: #f8fafc;
}
.text-slate-900 {
  color: #0f172a;
}
.text-decoration-none {
  text-decoration: none;
}
.logo-badge {
  width: 34px;
  height: 34px;
  border-radius: 10px;
  background: linear-gradient(135deg, #4f46e5 0%, #3730a3 100%);
}
.content-wrapper {
  max-width: 1180px;
  margin: 0 auto;
}
.profile-banner {
  border-radius: 18px;
  border: 1px solid #e2e8f0;
  background: #ffffff;
}
.minimal-card {
  border-radius: 14px;
  border: 1px solid #e2e8f0;
  overflow: hidden;
  transition: transform 0.22s ease, box-shadow 0.22s ease;
}
.minimal-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 12px 24px -10px rgba(15, 23, 42, 0.12);
}
.preview-link {
  height: 168px;
  overflow: hidden;
  text-decoration: none;
  background-color: #0f172a;
}
.custom-cover-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}
.cover-glow-circle {
  position: absolute;
  width: 180px;
  height: 180px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.12);
  top: -50px;
  right: -40px;
}
.brand-logo-box {
  width: 56px;
  height: 56px;
  border-radius: 16px;
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.16);
}
.cover-favicon {
  width: 34px;
  height: 34px;
  object-fit: contain;
}
.cover-brand-title {
  font-size: 18px;
  font-weight: 800;
}
.cover-domain-sub {
  font-size: 11.5px;
  margin-top: 2px;
}
.floating-category {
  position: absolute;
  top: 10px;
  left: 10px;
  z-index: 2;
  background: rgba(15, 23, 42, 0.65);
  backdrop-filter: blur(6px);
  color: #ffffff;
  font-size: 11px;
  font-weight: 600;
  padding: 3px 10px;
  border-radius: 999px;
}
.mini-favicon {
  width: 18px;
  height: 18px;
  border-radius: 4px;
  object-fit: contain;
}
.desc-text {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  line-height: 1.45;
  min-height: 40px;
}
.empty-box {
  border-radius: 16px;
  border: 1px dashed #cbd5e1;
  background: #ffffff;
}
.rounded-btn {
  border-radius: 8px;
}
</style>
