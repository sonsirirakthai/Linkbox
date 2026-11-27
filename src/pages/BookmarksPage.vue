<template>
  <q-page class="q-pa-md q-pa-lg-xl">
    <div class="content-wrapper">
      <div class="row items-center justify-between q-gutter-sm q-mb-lg">
        <div>
          <div class="row items-center q-gutter-sm">
            <h1 class="text-h5 text-weight-bold q-my-none">
              {{ activeCategory === 'ALL' ? 'ลิงก์เว็บโปรดทั้งหมด' : activeCategory }}
            </h1>
            <q-badge color="indigo-1" text-color="indigo-8" class="text-weight-bold q-px-sm py-xs">
              {{ filteredBookmarks.length }} รายการ
            </q-badge>
          </div>
          <div class="text-caption text-grey-6 q-mt-xs">
            คลิกที่หน้าปกหรือปุ่มเปิดลิงก์เพื่อเข้าสู่เว็บไซต์
          </div>
        </div>
      </div>

      <div v-if="bookmarkStore.loading" class="row q-col-gutter-lg">
        <div v-for="n in 3" :key="n" class="col-12 col-sm-6 col-md-4">
          <q-card flat class="skeleton-card">
            <q-skeleton height="168px" square />
            <q-card-section>
              <q-skeleton type="text" width="70%" />
              <q-skeleton type="text" width="45%" />
            </q-card-section>
          </q-card>
        </div>
      </div>

      <div v-else-if="filteredBookmarks.length === 0" class="empty-box text-center q-pa-xl">
        <q-icon name="web_asset" size="48px" color="grey-5" class="q-mb-sm" />
        <div class="text-subtitle1 text-weight-bold">
          {{ searchQuery ? 'ไม่พบเว็บไซต์ที่ตรงกับคำค้นหา' : 'ยังไม่มีลิงก์ในหมวดหมู่นี้' }}
        </div>
        <p class="text-caption text-grey-6 q-mb-md">
          กดปุ่มด้านล่างเพื่อเพิ่มเว็บไซต์โปรดของคุณ
        </p>
        <q-btn
          unelevated
          no-caps
          color="indigo-7"
          icon="add"
          label="เพิ่มลิงก์ใหม่"
          :to="
            activeCategory !== 'ALL'
              ? { path: '/bookmarks/add', query: { category: activeCategory } }
              : '/bookmarks/add'
          "
          class="rounded-btn"
        />
      </div>

      <div v-else class="row q-col-gutter-lg">
        <div
          v-for="item in filteredBookmarks"
          :key="item.id"
          class="col-12 col-sm-6 col-lg-4"
        >
          <BookmarkCard
            :item="item"
            @copy="copyLink"
            @delete="confirmDelete"
          />
        </div>
      </div>
    </div>
  </q-page>
</template>

<script setup>
import { computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useQuasar, copyToClipboard } from 'quasar'
import { useBookmarkStore } from '../stores/bookmarkStore'
import BookmarkCard from '../components/BookmarkCard.vue'

const route = useRoute()
const $q = useQuasar()
const bookmarkStore = useBookmarkStore()

onMounted(() => {
  if (bookmarkStore.fetchBookmarks) {
    bookmarkStore.fetchBookmarks()
  }
})

const activeCategory = computed(() => route.query.category || 'ALL')
const searchQuery = computed(() => route.query.q || '')

const filteredBookmarks = computed(() => {
  const list = bookmarkStore.bookmarks || []
  return list.filter((item) => {
    const matchCategory =
      activeCategory.value === 'ALL' || item.category === activeCategory.value
    const q = searchQuery.value.toLowerCase().trim()
    const matchQuery =
      !q ||
      (item.title && item.title.toLowerCase().includes(q)) ||
      (item.url && item.url.toLowerCase().includes(q)) ||
      (item.category && item.category.toLowerCase().includes(q)) ||
      (item.description && item.description.toLowerCase().includes(q))
    return matchCategory && matchQuery
  })
})

const formatUrl = (url) => {
  if (!url) return '#'
  return /^https?:\/\//i.test(url) ? url : `https://${url}`
}

const copyLink = async (url) => {
  try {
    await copyToClipboard(formatUrl(url))
    $q.notify({
      message: 'คัดลอกลิงก์เรียบร้อยแล้ว',
      color: 'indigo-7',
      icon: 'check_circle',
      position: 'bottom-right',
      timeout: 1500
    })
  } catch {
    $q.notify({ message: 'ไม่สามารถคัดลอกลิงก์ได้', color: 'negative' })
  }
}

const confirmDelete = (item) => {
  $q.dialog({
    title: 'ยืนยันการลบลิงก์',
    message: `ต้องการลบ "${item.title}" ออกจากรายการใช่หรือไม่?`,
    cancel: { label: 'ยกเลิก', flat: true, color: 'grey-7' },
    ok: { label: 'ลบลิงก์', unelevated: true, color: 'red-6' },
    persistent: true
  }).onOk(async () => {
    if (bookmarkStore.deleteBookmark) {
      await bookmarkStore.deleteBookmark(item.id)
      $q.notify({
        message: 'ลบลิงก์เรียบร้อยแล้ว',
        color: 'grey-9',
        icon: 'delete',
        position: 'bottom-right',
        timeout: 1500
      })
    }
  })
}
</script>

<style scoped>
.content-wrapper {
  max-width: 1180px;
  margin: 0 auto;
}

.skeleton-card {
  border-radius: 14px;
  border: 1px solid #e2e8f0;
  overflow: hidden;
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