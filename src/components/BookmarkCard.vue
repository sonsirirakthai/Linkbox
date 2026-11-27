<template>
  <q-card flat class="minimal-card column justify-between full-height">
    <div>
      <a
        :href="formatUrl(item.url)"
        target="_blank"
        rel="noopener noreferrer"
        class="preview-link block relative-position"
        :style="!item.coverImage ? { background: brandCover.gradient } : {}"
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
              :style="{ backgroundColor: brandCover.badgeBg }"
            >
              <svg
                v-if="brandCover.key === 'youtube'"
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
                v-else-if="brandCover.key === 'canva'"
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
                :alt="brandCover.label"
                class="cover-favicon"
              />
            </div>

            <div
              class="cover-brand-title"
              :style="{ color: brandCover.textColor }"
            >
              {{ brandCover.label }}
            </div>
            <div
              class="cover-domain-sub"
              :style="{ color: brandCover.subColor }"
            >
              {{ cleanDomain }}
            </div>
          </div>
        </template>

        <span v-if="item.category" class="floating-category">
          {{ item.category }}
        </span>

        <div class="preview-overlay flex flex-center">
          <q-chip
            color="white"
            text-color="indigo-8"
            icon="open_in_new"
            size="sm"
            class="text-weight-bold shadow-2"
          >
            เปิดเว็บไซต์
          </q-chip>
        </div>
      </a>

      <q-card-section class="q-pa-md">
        <div class="row items-center no-wrap q-mb-xs">
          <svg
            v-if="brandCover.key === 'canva'"
            viewBox="0 0 24 24"
            width="18"
            height="18"
            class="q-mr-sm shrink-0"
          >
            <circle cx="12" cy="12" r="11" fill="#00C4CC" />
            <text
              x="12"
              y="15.5"
              text-anchor="middle"
              fill="#ffffff"
              font-family="Georgia, serif"
              font-style="italic"
              font-weight="bold"
              font-size="11"
            >
              C
            </text>
          </svg>
          <img
            v-else
            :src="getFaviconUrl(item.url)"
            alt="favicon"
            class="mini-favicon q-mr-sm"
          />
          <div class="text-subtitle1 text-weight-bold ellipsis">
            {{ item.title }}
          </div>
        </div>

        <a
          :href="formatUrl(item.url)"
          target="_blank"
          rel="noopener noreferrer"
          class="domain-text text-caption ellipsis block q-mb-sm"
        >
          {{ cleanDomain }}
        </a>

        <p class="desc-text text-body2 text-grey-6 q-mb-none">
          {{ item.description || 'ไม่มีคำอธิบายเพิ่มเติม' }}
        </p>
      </q-card-section>
    </div>

    <div>
      <q-separator color="grey-2" />
      <q-card-actions class="q-px-md q-py-sm justify-between">
        <div class="row items-center q-gutter-xs">
          <q-btn
            flat
            dense
            no-caps
            size="sm"
            color="indigo-7"
            icon="open_in_new"
            label="เปิดเว็บ"
            :href="formatUrl(item.url)"
            target="_blank"
            class="q-px-sm"
          />
          <q-btn
            flat
            dense
            no-caps
            size="sm"
            color="grey-7"
            icon="content_copy"
            label="คัดลอก"
            class="q-px-sm"
            @click="$emit('copy', item.url)"
          />
        </div>

        <div class="row items-center">
          <q-btn
            flat
            round
            dense
            size="sm"
            color="grey-7"
            icon="edit"
            :to="`/bookmarks/edit/${item.id}`"
          >
            <q-tooltip>แก้ไข</q-tooltip>
          </q-btn>
          <q-btn
            flat
            round
            dense
            size="sm"
            color="red-5"
            icon="delete_outline"
            @click="$emit('delete', item)"
          >
            <q-tooltip>ลบ</q-tooltip>
          </q-btn>
        </div>
      </q-card-actions>
    </div>
  </q-card>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  item: {
    type: Object,
    required: true
  }
})

defineEmits(['copy', 'delete'])

const formatUrl = (url) => {
  if (!url) return '#'
  return /^https?:\/\//i.test(url) ? url : `https://${url}`
}

const cleanDomain = computed(() => {
  try {
    const u = new URL(formatUrl(props.item.url))
    return u.hostname.replace(/^www\./, '')
  } catch {
    return props.item.url
  }
})

const getFaviconUrl = (url) => {
  try {
    const u = new URL(formatUrl(url))
    const domain = u.hostname.replace(/^www\./, '')
    return `https://www.google.com/s2/favicons?domain=${domain}&sz=128`
  } catch {
    return ''
  }
}

const brandCover = computed(() => {
  const domain = cleanDomain.value.toLowerCase()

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
  if (domain.includes('facebook.com') || domain.includes('fb.com')) {
    return {
      key: 'facebook',
      label: 'Facebook',
      gradient: 'linear-gradient(135deg, #1d4ed8 0%, #2563eb 60%, #1e3a8a 100%)',
      badgeBg: '#ffffff',
      textColor: '#ffffff',
      subColor: 'rgba(255, 255, 255, 0.8)'
    }
  }
  if (domain.includes('tiktok.com')) {
    return {
      key: 'tiktok',
      label: 'TikTok',
      gradient: 'linear-gradient(135deg, #09090b 0%, #18181b 60%, #be123c 100%)',
      badgeBg: '#ffffff',
      textColor: '#ffffff',
      subColor: 'rgba(255, 255, 255, 0.75)'
    }
  }
  if (domain.includes('instagram.com')) {
    return {
      key: 'instagram',
      label: 'Instagram',
      gradient: 'linear-gradient(135deg, #f59e0b 0%, #ec4899 50%, #8b5cf6 100%)',
      badgeBg: '#ffffff',
      textColor: '#ffffff',
      subColor: 'rgba(255, 255, 255, 0.85)'
    }
  }
  if (domain.includes('github.com')) {
    return {
      key: 'github',
      label: 'GitHub',
      gradient: 'linear-gradient(135deg, #0f172a 0%, #1e293b 65%, #334155 100%)',
      badgeBg: '#ffffff',
      textColor: '#ffffff',
      subColor: 'rgba(255, 255, 255, 0.75)'
    }
  }
  if (domain.includes('figma.com')) {
    return {
      key: 'figma',
      label: 'Figma',
      gradient: 'linear-gradient(135deg, #1e1b4b 0%, #4c1d95 55%, #db2777 100%)',
      badgeBg: '#ffffff',
      textColor: '#ffffff',
      subColor: 'rgba(255, 255, 255, 0.8)'
    }
  }
  if (domain.includes('notion.so') || domain.includes('notion.site')) {
    return {
      key: 'notion',
      label: 'Notion',
      gradient: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)',
      badgeBg: '#ffffff',
      textColor: '#0f172a',
      subColor: '#475569'
    }
  }
  if (domain.includes('netflix.com')) {
    return {
      key: 'netflix',
      label: 'Netflix',
      gradient: 'linear-gradient(135deg, #09090b 0%, #450a0a 60%, #b91c1c 100%)',
      badgeBg: '#ffffff',
      textColor: '#ffffff',
      subColor: 'rgba(255, 255, 255, 0.78)'
    }
  }
  if (domain.includes('spotify.com')) {
    return {
      key: 'spotify',
      label: 'Spotify',
      gradient: 'linear-gradient(135deg, #064e3b 0%, #15803d 55%, #16a34a 100%)',
      badgeBg: '#ffffff',
      textColor: '#ffffff',
      subColor: 'rgba(255, 255, 255, 0.82)'
    }
  }
  if (domain.includes('readawrite.com')) {
    return {
      key: 'readawrite',
      label: 'readAwrite',
      gradient: 'linear-gradient(135deg, #0d9488 0%, #14b8a6 60%, #0f766e 100%)',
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
})
</script>

<style scoped>
.minimal-card {
  border-radius: 14px;
  border: 1px solid #e2e8f0;
  overflow: hidden;
  transition: transform 0.22s ease, box-shadow 0.22s ease, border-color 0.22s ease;
}

.minimal-card:hover {
  transform: translateY(-4px);
  border-color: #cbd5e1;
  box-shadow: 0 12px 24px -10px rgba(15, 23, 42, 0.12);
}

.preview-link {
  height: 168px;
  overflow: hidden;
  border-bottom: 1px solid rgba(0, 0, 0, 0.06);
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
  pointer-events: none;
}

.cover-content {
  z-index: 1;
  transition: transform 0.3s ease;
}

.minimal-card:hover .cover-content {
  transform: scale(1.04);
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
  letter-spacing: -0.01em;
  line-height: 1.2;
}

.cover-domain-sub {
  font-size: 11.5px;
  font-weight: 500;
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

.preview-overlay {
  position: absolute;
  inset: 0;
  z-index: 3;
  background: rgba(15, 23, 42, 0.32);
  opacity: 0;
  transition: opacity 0.2s ease;
}

.preview-link:hover .preview-overlay {
  opacity: 1;
}

.mini-favicon {
  width: 18px;
  height: 18px;
  border-radius: 4px;
  object-fit: contain;
}

.domain-text {
  color: #64748b;
  text-decoration: none;
}

.domain-text:hover {
  color: #4f46e5;
  text-decoration: underline;
}

.desc-text {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  line-height: 1.45;
  min-height: 40px;
}
</style>