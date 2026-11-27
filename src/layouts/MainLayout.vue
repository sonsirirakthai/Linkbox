<template>
  <q-layout view="lHh Lpr lFf" class="bg-slate-50">
    <!-- แถบด้านบน (Top Header) -->
    <q-header bordered class="bg-white text-slate-900">
      <q-toolbar class="q-px-md q-py-xs" style="min-height: 64px">
        <q-btn
          flat
          dense
          round
          icon="menu"
          aria-label="Menu"
          class="lt-md q-mr-sm"
          @click="leftDrawerOpen = !leftDrawerOpen"
        />

        <!-- โลโก้ LinkBox -->
        <router-link to="/bookmarks" class="row items-center no-wrap text-decoration-none q-mr-lg">
          <div class="logo-badge flex flex-center q-mr-sm">
            <q-icon name="bookmark" color="white" size="20px" />
          </div>
          <span class="text-h6 text-weight-bolder text-slate-900 tracking-tight">LinkBox</span>
        </router-link>

        <!-- ช่องค้นหาตรงกลาง -->
        <div class="col row justify-center">
          <q-input
            v-model="searchText"
            outlined
            dense
            rounded
            bg-color="grey-1"
            input-class="text-slate-900"
            placeholder="ค้นหาชื่อเว็บ, URL หรือหมวดหมู่..."
            class="search-input"
            @update:model-value="onSearchChange"
          >
            <template #prepend>
              <q-icon name="search" color="grey-7" />
            </template>
            <template v-if="searchText" #append>
              <q-icon
                name="close"
                class="cursor-pointer"
                color="grey-7"
                @click="clearSearch"
              />
            </template>
          </q-input>
        </div>
      </q-toolbar>
    </q-header>

    <!-- แถบเมนูด้านซ้าย (Sidebar) -->
    <q-drawer
      v-model="leftDrawerOpen"
      show-if-above
      bordered
      :width="256"
      class="bg-white column justify-between"
    >
      <div class="q-pa-md">
        <!-- ปุ่ม + เพิ่มลิงก์ใหม่ -->
        <q-btn
          unelevated
          no-caps
          color="indigo-7"
          icon="add"
          label="เพิ่มลิงก์ใหม่"
          class="full-width add-link-btn text-weight-bold q-py-sm q-mb-lg"
          :to="
            activeCategory !== 'ALL'
              ? { path: '/bookmarks/add', query: { category: activeCategory } }
              : '/bookmarks/add'
          "
        />

        <!-- คลังลิงก์ของฉัน -->
        <div class="sidebar-section-label q-mb-xs">คลังลิงก์ของฉัน</div>
        <q-list dense class="q-mb-md">
          <q-item
            clickable
            v-ripple
            :active="activeCategory === 'ALL'"
            active-class="active-nav-item"
            class="nav-item q-mb-xs"
            @click="selectCategory('ALL')"
          >
            <q-item-section avatar style="min-width: 34px">
              <q-icon name="inventory_2" size="20px" />
            </q-item-section>
            <q-item-section class="text-weight-medium">ทั้งหมด</q-item-section>
            <q-item-section side>
              <q-badge
                :color="activeCategory === 'ALL' ? 'indigo-7' : 'grey-2'"
                :text-color="activeCategory === 'ALL' ? 'white' : 'grey-7'"
                rounded
                class="text-weight-bold"
              >
                {{ totalCount }}
              </q-badge>
            </q-item-section>
          </q-item>
        </q-list>

        <!-- หัวข้อหมวดหมู่ + ปุ่ม + สร้างหมวดหมู่ -->
        <div class="row items-center justify-between q-mb-xs q-px-xs">
          <span class="sidebar-section-label">หมวดหมู่ ({{ categoryList.length }})</span>
          <q-btn
            flat
            round
            dense
            size="xs"
            color="indigo-7"
            icon="add"
            @click="openAddCategoryDialog"
          >
            <q-tooltip>สร้างหมวดหมู่ใหม่</q-tooltip>
          </q-btn>
        </div>

        <!-- รายการหมวดหมู่ -->
        <q-list dense>
          <q-item
            v-for="cat in categoryList"
            :key="cat.name"
            clickable
            v-ripple
            :active="activeCategory === cat.name"
            active-class="active-nav-item"
            class="nav-item q-mb-xs"
            @click="selectCategory(cat.name)"
          >
            <q-item-section avatar style="min-width: 34px">
              <q-icon name="folder_open" size="20px" />
            </q-item-section>
            <q-item-section class="ellipsis text-weight-medium">
              {{ cat.name }}
            </q-item-section>
            <q-item-section side>
              <div class="row items-center q-gutter-xs">
                <q-btn
                  v-if="cat.count === 0 && cat.isCustom"
                  flat
                  round
                  dense
                  size="xs"
                  icon="close"
                  color="grey-5"
                  @click.stop="removeCustomCategory(cat.name)"
                >
                  <q-tooltip>ลบหมวดหมู่ว่าง</q-tooltip>
                </q-btn>
                <q-badge
                  :color="activeCategory === cat.name ? 'indigo-7' : 'grey-2'"
                  :text-color="activeCategory === cat.name ? 'white' : 'grey-7'"
                  rounded
                  class="text-weight-bold"
                >
                  {{ cat.count }}
                </q-badge>
              </div>
            </q-item-section>
          </q-item>
        </q-list>
      </div>

      <!-- ส่วนท้าย Sidebar: ข้อมูลผู้ใช้ & ออกจากระบบ -->
      <div class="q-pa-md sidebar-footer">
        <div class="row items-center no-wrap q-mb-sm">
          <q-avatar size="34px" color="indigo-1" text-color="indigo-7" class="text-weight-bold q-mr-sm">
            {{ userInitial }}
          </q-avatar>
          <div class="text-subtitle2 text-weight-bold ellipsis">
            Hi, {{ authStore.user?.displayName || authStore.user?.username || 'User' }}
          </div>
        </div>
        <q-btn
          outline
          no-caps
          color="grey-7"
          icon="logout"
          label="ออกจากระบบ"
          class="full-width rounded-btn"
          size="sm"
          @click="handleLogout"
        />
      </div>
    </q-drawer>

    <!-- พื้นที่เนื้อหาหลัก -->
    <q-page-container>
      <router-view />
    </q-page-container>

    <!-- หน้าต่างสร้างหมวดหมู่ใหม่ -->
    <q-dialog v-model="addCategoryModal" persistent>
      <q-card class="category-dialog-card q-pa-sm">
        <q-card-section class="row items-center justify-between q-pb-sm">
          <div class="row items-center no-wrap">
            <div class="dialog-icon-box flex flex-center q-mr-md">
              <q-icon name="create_new_folder" color="indigo-7" size="24px" />
            </div>
            <div>
              <div class="text-h6 text-weight-bold text-slate-900" style="line-height: 1.25">
                สร้างหมวดหมู่ใหม่
              </div>
              <div class="text-caption text-grey-6">
                จัดระเบียบคลังลิงก์ของคุณให้ค้นหาง่ายขึ้น
              </div>
            </div>
          </div>
          <q-btn flat round dense icon="close" color="grey-6" v-close-popup />
        </q-card-section>

        <q-separator color="grey-2" class="q-my-xs" />

        <q-card-section class="q-pt-md">
          <label class="dialog-field-label">ชื่อหมวดหมู่</label>
          <q-input
            v-model="newCategoryName"
            outlined
            dense
            autofocus
            bg-color="grey-1"
            input-class="text-slate-900"
            placeholder="เช่น ผลงานเว็บไซต์, งานออกแบบ, เรียนออนไลน์"
            class="dialog-input"
            @keyup.enter="confirmAddCategory"
          >
            <template #prepend>
              <q-icon name="folder_open" color="indigo-5" />
            </template>
            <template v-if="newCategoryName" #append>
              <q-icon
                name="cancel"
                class="cursor-pointer"
                color="grey-5"
                @click="newCategoryName = ''"
              />
            </template>
          </q-input>
        </q-card-section>

        <q-card-actions align="right" class="q-px-md q-pb-md q-pt-xs q-gutter-sm">
          <q-btn
            flat
            no-caps
            label="ยกเลิก"
            color="grey-7"
            class="rounded-btn q-px-md"
            v-close-popup
          />
          <q-btn
            unelevated
            no-caps
            icon="check"
            label="สร้างหมวดหมู่"
            color="indigo-7"
            :disable="!newCategoryName.trim()"
            class="rounded-btn q-px-lg text-weight-bold shadow-2"
            @click="confirmAddCategory"
          />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </q-layout>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import { useAuthStore } from '../stores/authStore'
import { useBookmarkStore } from '../stores/bookmarkStore'

const route = useRoute()
const router = useRouter()
const $q = useQuasar()
const authStore = useAuthStore()
const bookmarkStore = useBookmarkStore()

const leftDrawerOpen = ref(false)
const searchText = ref(route.query.q ? String(route.query.q) : '')
const customCategories = ref([])

// สถานะสำหรับหน้าต่างสร้างหมวดหมู่ใหม่
const addCategoryModal = ref(false)
const newCategoryName = ref('')

const getCustomCatKey = () => {
  const username = authStore.user?.username?.toLowerCase().trim() || 'guest'
  return `linkbox_custom_categories_${username}`
}

const loadCustomCategories = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(getCustomCatKey()) || '[]')
    customCategories.value = Array.isArray(saved) ? saved : []
  } catch {
    customCategories.value = []
  }
}

const saveCustomCategories = () => {
  localStorage.setItem(getCustomCatKey(), JSON.stringify(customCategories.value))
}

onMounted(async () => {
  $q.dark.set(false)
  loadCustomCategories()
  if (bookmarkStore.fetchBookmarks) {
    await bookmarkStore.fetchBookmarks()
  }
})

watch(
  () => authStore.user?.username,
  () => {
    loadCustomCategories()
    if (bookmarkStore.fetchBookmarks) {
      bookmarkStore.fetchBookmarks()
    }
  }
)

const activeCategory = computed(() => route.query.category || 'ALL')
const totalCount = computed(() => (bookmarkStore.bookmarks || []).length)

const userInitial = computed(() => {
  const name = authStore.user?.displayName || authStore.user?.username || 'U'
  return name.charAt(0).toUpperCase()
})

const categoryList = computed(() => {
  const counts = new Map()
  ;(bookmarkStore.bookmarks || []).forEach((b) => {
    const cat = (b.category || '').trim()
    if (cat) {
      counts.set(cat, (counts.get(cat) || 0) + 1)
    }
  })

  const customSet = new Set(customCategories.value.map((c) => c.trim()).filter(Boolean))
  const allNames = new Set([...customSet, ...counts.keys()])

  return Array.from(allNames).map((name) => ({
    name,
    count: counts.get(name) || 0,
    isCustom: customSet.has(name)
  }))
})

const selectCategory = (cat) => {
  const query = { ...route.query }
  if (cat === 'ALL') {
    delete query.category
  } else {
    query.category = cat
  }
  router.push({ path: '/bookmarks', query })
}

const onSearchChange = (val) => {
  const query = { ...route.query }
  if (val && val.trim()) {
    query.q = val.trim()
  } else {
    delete query.q
  }
  router.push({ path: '/bookmarks', query })
}

const clearSearch = () => {
  searchText.value = ''
  onSearchChange('')
}

const openAddCategoryDialog = () => {
  newCategoryName.value = ''
  addCategoryModal.value = true
}

const confirmAddCategory = () => {
  const clean = (newCategoryName.value || '').trim()
  if (!clean) return

  if (!customCategories.value.includes(clean)) {
    customCategories.value.push(clean)
    saveCustomCategories()
  }

  addCategoryModal.value = false
  newCategoryName.value = ''
  selectCategory(clean)

  $q.notify({
    message: `สร้างหมวดหมู่ "${clean}" เรียบร้อยแล้ว`,
    color: 'indigo-7',
    icon: 'create_new_folder',
    position: 'bottom-right',
    timeout: 1800
  })
}

const removeCustomCategory = (name) => {
  customCategories.value = customCategories.value.filter((c) => c !== name)
  saveCustomCategories()
  if (activeCategory.value === name) {
    selectCategory('ALL')
  }
}

const handleLogout = () => {
  authStore.logout()
  router.push('/login')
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
.search-input {
  width: 100%;
  max-width: 440px;
}
.search-input :deep(.q-field__native),
.search-input :deep(input),
.dialog-input :deep(.q-field__native),
.dialog-input :deep(input) {
  color: #0f172a !important;
  font-weight: 500;
}
.search-input :deep(.q-field__native::placeholder),
.search-input :deep(input::placeholder),
.dialog-input :deep(.q-field__native::placeholder),
.dialog-input :deep(input::placeholder) {
  color: #64748b !important;
  opacity: 1 !important;
}
.add-link-btn {
  border-radius: 10px;
  box-shadow: 0 4px 12px rgba(67, 56, 202, 0.22);
}
.sidebar-section-label {
  font-size: 11.5px;
  font-weight: 700;
  color: #64748b;
  letter-spacing: 0.02em;
}
.nav-item {
  border-radius: 10px;
  color: #334155;
  min-height: 40px;
}
.active-nav-item {
  background-color: #eef2ff !important;
  color: #3730a3 !important;
  font-weight: 700;
}
.sidebar-footer {
  border-top: 1px solid #f1f5f9;
}
.rounded-btn {
  border-radius: 10px;
}

/* สไตล์หน้าต่างสร้างหมวดหมู่ใหม่ */
.category-dialog-card {
  width: 100%;
  max-width: 440px;
  border-radius: 18px;
  border: 1px solid #e2e8f0;
  box-shadow: 0 20px 35px -10px rgba(15, 23, 42, 0.16);
}
.dialog-icon-box {
  width: 46px;
  height: 46px;
  border-radius: 13px;
  background-color: #eef2ff;
  flex-shrink: 0;
}
.dialog-field-label {
  display: block;
  font-size: 13px;
  font-weight: 600;
  color: #334155;
  margin-bottom: 6px;
}
</style>