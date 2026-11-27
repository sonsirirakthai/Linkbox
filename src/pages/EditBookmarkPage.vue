<template>
  <q-page class="form-page q-pa-md q-pa-md-xl flex flex-center">
    <div class="form-container">
      <q-btn
        flat
        no-caps
        color="grey-7"
        icon="arrow_back"
        label="กลับไปหน้ารายการลิงก์"
        to="/bookmarks"
        class="q-mb-md"
      />

      <q-card flat class="form-card q-pa-md q-pa-sm-lg">
        <q-card-section class="row items-center q-gutter-md q-pb-sm">
          <div class="header-icon flex flex-center">
            <q-icon name="edit_note" size="28px" color="indigo-6" />
          </div>
          <div>
            <div class="text-h5 text-weight-bold text-slate-900">แก้ไขข้อมูลลิงก์</div>
            <div class="text-caption text-grey-6">อัปเดตรายละเอียด รูปภาพหน้าปก หรือปรับตำแหน่งรูป</div>
          </div>
        </q-card-section>

        <q-separator color="grey-2" class="q-my-md" />

        <q-card-section class="q-pt-none">
          <q-form @submit.prevent="onUpdate" class="q-gutter-md">
            <div>
              <div class="row items-center justify-between q-mb-xs">
                <label class="field-label q-mb-none">รูปภาพหน้าปกของลิงก์</label>
                <span class="text-caption text-grey-6">รองรับไฟล์ภาพ JPG, PNG, WebP</span>
              </div>

              <div v-if="form.coverImage">
                <div
                  class="cover-preview-box relative-position select-none"
                  :class="isDragging ? 'cursor-grabbing' : 'cursor-grab'"
                  @mousedown.prevent="startDrag"
                  @touchstart.prevent="startTouchDrag"
                >
                  <img
                    :src="form.coverImage"
                    alt="Cover Preview"
                    class="custom-cover-preview"
                    draggable="false"
                    :style="coverPreviewStyle"
                  />

                  <div class="drag-hint-badge row items-center no-wrap">
                    <q-icon name="open_with" size="14px" class="q-mr-xs" />
                    <span>ลากรูปเพื่อปรับตำแหน่ง</span>
                  </div>

                  <div class="cover-actions-bar row q-gutter-xs" @mousedown.stop @touchstart.stop>
                    <q-btn
                      unelevated
                      dense
                      no-caps
                      size="sm"
                      color="white"
                      text-color="dark"
                      icon="photo_camera"
                      label="เปลี่ยนรูป"
                      class="q-px-sm shadow-2"
                      @click="triggerFileInput"
                    />
                    <q-btn
                      unelevated
                      dense
                      no-caps
                      size="sm"
                      color="red-6"
                      icon="delete"
                      label="ลบรูป"
                      class="q-px-sm shadow-2"
                      @click="clearCoverImage"
                    />
                  </div>
                </div>

                <div class="crop-toolbar row items-center q-gutter-sm q-px-sm q-py-xs q-mt-xs">
                  <q-icon name="zoom_out" size="18px" color="grey-6" />
                  <q-slider
                    v-model="form.coverZoom"
                    :min="1"
                    :max="2.5"
                    :step="0.05"
                    color="indigo-6"
                    class="col"
                  />
                  <q-icon name="zoom_in" size="18px" color="grey-6" />
                  <q-btn
                    flat
                    dense
                    no-caps
                    size="sm"
                    color="indigo-6"
                    icon="restart_alt"
                    label="รีเซ็ต"
                    @click="resetCoverPosition"
                  />
                </div>
              </div>

              <div
                v-else
                class="upload-dropzone flex flex-center column text-center cursor-pointer q-pa-md"
                @click="triggerFileInput"
                @dragover.prevent
                @drop.prevent="onDropFile"
              >
                <div class="upload-icon-circle flex flex-center q-mb-xs">
                  <q-icon name="add_photo_alternate" size="26px" color="indigo-6" />
                </div>
                <div class="text-body2 text-weight-bold text-indigo-7">
                  คลิกเพื่อเลือกรูปภาพหน้าปก หรือลากไฟล์มาวางที่นี่
                </div>
                <div class="text-caption text-grey-6">
                  หากไม่ใส่รูป ระบบจะใช้หน้าปกตามชื่อเว็บไซต์ให้อัตโนมัติ
                </div>
              </div>

              <input
                ref="fileInputRef"
                type="file"
                accept="image/*"
                class="hidden"
                @change="onFileSelected"
              />

              <q-input
                v-model="form.coverImage"
                outlined
                dense
                clearable
                bg-color="grey-1"
                placeholder="หรือวางลิงก์รูปภาพที่หามาเอง (https://...)"
                class="q-mt-sm"
              >
                <template #prepend>
                  <q-icon name="image" color="indigo-5" />
                </template>
              </q-input>
            </div>

            <div>
              <label class="field-label">ชื่อเว็บไซต์ <span class="text-red">*</span></label>
              <q-input
                v-model="form.title"
                outlined
                dense
                bg-color="grey-1"
                :rules="[(val) => !!val || 'กรุณากรอกชื่อเว็บไซต์']"
              >
                <template #prepend>
                  <q-icon name="title" color="indigo-5" />
                </template>
              </q-input>
            </div>

            <div>
              <label class="field-label">URL ลิงก์เว็บไซต์ <span class="text-red">*</span></label>
              <q-input
                v-model="form.url"
                outlined
                dense
                bg-color="grey-1"
                :rules="[(val) => !!val || 'กรุณากรอก URL เว็บไซต์']"
              >
                <template #prepend>
                  <q-icon name="link" color="indigo-5" />
                </template>
              </q-input>
            </div>

            <div>
              <label class="field-label">หมวดหมู่</label>
              <q-select
                v-model="form.category"
                :options="filteredCategoryOptions"
                outlined
                dense
                clearable
                use-input
                fill-input
                hide-selected
                bg-color="grey-1"
                input-debounce="0"
                new-value-mode="add-unique"
                placeholder="เลือกหมวดหมู่ หรือพิมพ์ชื่อหมวดหมู่ใหม่..."
                @filter="filterCategories"
                @input-value="(val) => (form.category = val)"
              >
                <template #prepend>
                  <q-icon name="folder_open" color="indigo-5" />
                </template>
                <template #no-option="{ inputValue }">
                  <q-item v-if="inputValue">
                    <q-item-section class="text-grey-7">
                      กด Enter เพื่อใช้หมวดหมู่ "<strong>{{ inputValue }}</strong>"
                    </q-item-section>
                  </q-item>
                </template>
              </q-select>
            </div>

            <div>
              <label class="field-label">คำอธิบายเพิ่มเติม</label>
              <q-input
                v-model="form.description"
                outlined
                type="textarea"
                rows="3"
                bg-color="grey-1"
              />
            </div>

            <div class="row justify-end q-gutter-sm q-pt-md">
              <q-btn
                flat
                no-caps
                label="ยกเลิก"
                color="grey-7"
                to="/bookmarks"
                class="q-px-md rounded-btn"
              />
              <q-btn
                unelevated
                no-caps
                type="submit"
                label="บันทึกการแก้ไข"
                icon="check"
                color="indigo-6"
                :loading="loading"
                class="q-px-lg rounded-btn submit-shadow"
              />
            </div>
          </q-form>
        </q-card-section>
      </q-card>
    </div>
  </q-page>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import { useBookmarkStore } from '../stores/bookmarkStore'
import { useAuthStore } from '../stores/authStore'

const route = useRoute()
const router = useRouter()
const $q = useQuasar()
const bookmarkStore = useBookmarkStore()
const authStore = useAuthStore()
const loading = ref(false)
const fileInputRef = ref(null)

const form = ref({
  title: '',
  url: '',
  coverImage: '',
  coverX: 50,
  coverY: 25,
  coverZoom: 1,
  category: '',
  description: ''
})

const coverPreviewStyle = computed(() => ({
  objectPosition: `${form.value.coverX}% ${form.value.coverY}%`,
  transform: `scale(${form.value.coverZoom || 1})`,
  transformOrigin: `${form.value.coverX}% ${form.value.coverY}%`
}))

const isDragging = ref(false)
let dragStartX = 0
let dragStartY = 0
let initialCoverX = 50
let initialCoverY = 25

const clamp = (val, min, max) => Math.min(Math.max(val, min), max)

const startDrag = (e) => {
  isDragging.value = true
  dragStartX = e.clientX
  dragStartY = e.clientY
  initialCoverX = form.value.coverX
  initialCoverY = form.value.coverY
  window.addEventListener('mousemove', onDragMove)
  window.addEventListener('mouseup', stopDrag)
}

const onDragMove = (e) => {
  if (!isDragging.value) return
  const dx = e.clientX - dragStartX
  const dy = e.clientY - dragStartY
  form.value.coverX = Math.round(clamp(initialCoverX - dx * 0.35, 0, 100))
  form.value.coverY = Math.round(clamp(initialCoverY - dy * 0.45, 0, 100))
}

const stopDrag = () => {
  isDragging.value = false
  window.removeEventListener('mousemove', onDragMove)
  window.removeEventListener('mouseup', stopDrag)
}

const startTouchDrag = (e) => {
  const touch = e.touches[0]
  if (!touch) return
  isDragging.value = true
  dragStartX = touch.clientX
  dragStartY = touch.clientY
  initialCoverX = form.value.coverX
  initialCoverY = form.value.coverY
  window.addEventListener('touchmove', onTouchMove, { passive: false })
  window.addEventListener('touchend', stopTouchDrag)
}

const onTouchMove = (e) => {
  if (!isDragging.value) return
  const touch = e.touches[0]
  if (!touch) return
  const dx = touch.clientX - dragStartX
  const dy = touch.clientY - dragStartY
  form.value.coverX = Math.round(clamp(initialCoverX - dx * 0.35, 0, 100))
  form.value.coverY = Math.round(clamp(initialCoverY - dy * 0.45, 0, 100))
}

const stopTouchDrag = () => {
  isDragging.value = false
  window.removeEventListener('touchmove', onTouchMove)
  window.removeEventListener('touchend', stopTouchDrag)
}

onUnmounted(() => {
  stopDrag()
  stopTouchDrag()
})

const resetCoverPosition = () => {
  form.value.coverX = 50
  form.value.coverY = 25
  form.value.coverZoom = 1
}

const triggerFileInput = () => {
  fileInputRef.value?.click()
}

const compressImageToBase64 = (file, maxWidth = 900, quality = 0.82) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      const img = new Image()
      img.onload = () => {
        const canvas = document.createElement('canvas')
        let width = img.width
        let height = img.height

        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width)
          width = maxWidth
        }

        canvas.width = width
        canvas.height = height
        const ctx = canvas.getContext('2d')
        ctx.drawImage(img, 0, 0, width, height)
        resolve(canvas.toDataURL('image/jpeg', quality))
      }
      img.onerror = reject
      img.src = e.target.result
    }
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

const processImageFile = async (file) => {
  if (!file) return
  if (!file.type.startsWith('image/')) {
    $q.notify({ message: 'กรุณาเลือกไฟล์รูปภาพเท่านั้น', color: 'warning', textColor: 'dark' })
    return
  }
  try {
    form.value.coverImage = await compressImageToBase64(file)
    resetCoverPosition()
  } catch {
    $q.notify({ message: 'ไม่สามารถโหลดรูปภาพได้', color: 'negative' })
  }
}

const onFileSelected = async (event) => {
  const file = event.target.files?.[0]
  await processImageFile(file)
  event.target.value = ''
}

const onDropFile = async (event) => {
  const file = event.dataTransfer?.files?.[0]
  await processImageFile(file)
}

const clearCoverImage = () => {
  form.value.coverImage = ''
  resetCoverPosition()
}

const allCategoryOptions = computed(() => {
  const set = new Set()
  const username = authStore.user?.username?.toLowerCase().trim() || 'guest'
  try {
    const custom = JSON.parse(localStorage.getItem(`linkbox_custom_categories_${username}`) || '[]')
    custom.forEach((c) => {
      if (c && c.trim()) set.add(c.trim())
    })
  } catch {
    // ignore
  }
  ;(bookmarkStore.bookmarks || []).forEach((b) => {
    if (b.category && b.category.trim()) {
      set.add(b.category.trim())
    }
  })
  return Array.from(set)
})

const filteredCategoryOptions = ref([])

const filterCategories = (val, update) => {
  update(() => {
    const needle = (val || '').toLowerCase().trim()
    filteredCategoryOptions.value = !needle
      ? allCategoryOptions.value
      : allCategoryOptions.value.filter((v) => v.toLowerCase().includes(needle))
  })
}

onMounted(async () => {
  const id = route.params.id
  if (!bookmarkStore.bookmarks.length && bookmarkStore.fetchBookmarks) {
    await bookmarkStore.fetchBookmarks()
  }
  filteredCategoryOptions.value = allCategoryOptions.value

  const existing = bookmarkStore.bookmarks.find((b) => String(b.id) === String(id))
  if (existing) {
    form.value = {
      title: existing.title || '',
      url: existing.url || '',
      coverImage: existing.coverImage || '',
      coverX: existing.coverX ?? 50,
      coverY: existing.coverY ?? 25,
      coverZoom: existing.coverZoom ?? 1,
      category: existing.category || '',
      description: existing.description || ''
    }
  }
})

const onUpdate = async () => {
  loading.value = true
  try {
    const id = route.params.id
    const cleanCategory = (form.value.category || '').trim()
    const payload = {
      ...form.value,
      coverImage: (form.value.coverImage || '').trim(),
      category: cleanCategory
    }
    if (bookmarkStore.updateBookmark) {
      await bookmarkStore.updateBookmark(id, payload)
    }
    $q.notify({
      message: 'อัปเดตข้อมูลเรียบร้อยแล้ว',
      color: 'indigo-6',
      icon: 'check_circle',
      position: 'bottom-right'
    })
    router.push(
      cleanCategory
        ? { path: '/bookmarks', query: { category: cleanCategory } }
        : '/bookmarks'
    )
  } catch (err) {
    $q.notify({
      message: err.message || 'เกิดข้อผิดพลาดในการแก้ไขข้อมูล',
      color: 'negative',
      icon: 'error'
    })
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.form-page {
  background-color: #f8fafc;
  min-height: 100vh;
}
.form-container {
  width: 100%;
  max-width: 560px;
}
.form-card {
  background: #ffffff;
  border-radius: 18px;
  border: 1px solid #e2e8f0;
  box-shadow: 0 4px 20px rgba(15, 23, 42, 0.04);
}
.upload-dropzone {
  height: 160px;
  border-radius: 12px;
  border: 2px dashed #c7d2fe;
  background-color: #f8fafc;
  transition: all 0.2s ease;
}
.upload-dropzone:hover {
  border-color: #4f46e5;
  background-color: #eef2ff;
}
.upload-icon-circle {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background-color: #e0e7ff;
}
.cover-preview-box {
  height: 185px;
  border-radius: 12px;
  overflow: hidden;
  border: 1px solid #cbd5e1;
  background: #0f172a;
}
.custom-cover-preview {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  transition: transform 0.08s ease-out;
}
.drag-hint-badge {
  position: absolute;
  top: 10px;
  left: 10px;
  background: rgba(15, 23, 42, 0.72);
  backdrop-filter: blur(4px);
  color: #ffffff;
  font-size: 11.5px;
  font-weight: 600;
  padding: 4px 10px;
  border-radius: 999px;
  pointer-events: none;
}
.cover-actions-bar {
  position: absolute;
  bottom: 10px;
  right: 10px;
}
.crop-toolbar {
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
}
.cursor-grab {
  cursor: grab;
}
.cursor-grabbing {
  cursor: grabbing;
}
.header-icon {
  width: 52px;
  height: 52px;
  border-radius: 14px;
  background: #eef2ff;
}
.text-slate-900 {
  color: #0f172a;
}
.field-label {
  display: block;
  font-size: 13px;
  font-weight: 600;
  color: #334155;
  margin-bottom: 6px;
}
.rounded-btn {
  border-radius: 10px;
}
.submit-shadow {
  box-shadow: 0 4px 12px rgba(79, 70, 229, 0.25);
}

:global(.body--dark) .form-page {
  background-color: #0f172a;
}
:global(.body--dark) .form-card {
  background-color: #1e293b;
  border-color: #334155;
}
:global(.body--dark) .upload-dropzone,
:global(.body--dark) .crop-toolbar {
  background-color: #0f172a;
  border-color: #334155;
}
:global(.body--dark) .text-slate-900,
:global(.body--dark) .field-label {
  color: #f8fafc;
}
</style>
