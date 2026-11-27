<template>
  <q-layout view="lHh Lpr lFf">
    <q-page-container>
      <q-page class="login-bg flex flex-center q-pa-md">
        <q-card flat class="auth-card q-pa-md q-pa-sm-lg">
          <!-- โลโก้และหัวข้อ -->
          <q-card-section class="text-center q-pb-sm">
            <div class="brand-icon flex flex-center q-mx-auto q-mb-sm">
              <q-icon name="bookmark" color="white" size="28px" />
            </div>
            <div class="text-h5 text-weight-bolder text-slate-900">LinkBox</div>
            <div class="text-caption text-grey-6">
              คลังเก็บลิงก์เว็บโปรด
            </div>
          </q-card-section>

          <!-- แท็บสลับ เข้าสู่ระบบ / สมัครสมาชิก -->
          <q-tabs
            v-model="tab"
            dense
            class="text-grey-7 q-mb-md"
            active-color="indigo-9"
            indicator-color="indigo-9"
            align="justify"
            narrow-indicator
          >
            <q-tab name="login" no-caps label="เข้าสู่ระบบ" />
            <q-tab name="register" no-caps label="สมัครสมาชิกใหม่" />
          </q-tabs>

          <q-tab-panels v-model="tab" animated class="bg-transparent">
            <!-- ฟอร์มเข้าสู่ระบบ -->
            <q-tab-panel name="login" class="q-pa-xs">
              <q-form @submit.prevent="onLogin" class="column q-gutter-y-md">
                <div>
                  <label class="field-label">ชื่อผู้ใช้ (Username) <span class="text-red">*</span></label>
                  <q-input
                    v-model="loginForm.username"
                    outlined
                    dense
                    bg-color="grey-1"
                    placeholder="กรอกชื่อผู้ใช้ของคุณ"
                    :rules="[(val) => !!val || 'กรุณากรอกชื่อผู้ใช้']"
                  >
                    <template #prepend>
                      <q-icon name="person_outline" color="indigo-7" />
                    </template>
                  </q-input>
                </div>

                <div>
                  <label class="field-label">รหัสผ่าน <span class="text-red">*</span></label>
                  <q-input
                    v-model="loginForm.password"
                    outlined
                    dense
                    bg-color="grey-1"
                    :type="showLoginPwd ? 'text' : 'password'"
                    placeholder="กรอกรหัสผ่าน"
                    :rules="[(val) => !!val || 'กรุณากรอกรหัสผ่าน']"
                  >
                    <template #prepend>
                      <q-icon name="lock_outline" color="indigo-7" />
                    </template>
                    <template #append>
                      <q-icon
                        :name="showLoginPwd ? 'visibility_off' : 'visibility'"
                        class="cursor-pointer"
                        color="grey-6"
                        @click="showLoginPwd = !showLoginPwd"
                      />
                    </template>
                  </q-input>
                </div>

                <div class="q-pt-xs">
                  <q-btn
                    unelevated
                    no-caps
                    type="submit"
                    icon="login"
                    label="เข้าสู่ระบบ"
                    :loading="loading"
                    class="full-width auth-submit-btn text-weight-bold"
                  />
                </div>
              </q-form>
            </q-tab-panel>

            <!-- ฟอร์มสมัครสมาชิก -->
            <q-tab-panel name="register" class="q-pa-xs">
              <q-form @submit.prevent="onRegister" class="column q-gutter-y-md">
                <div>
                  <label class="field-label">ชื่อผู้ใช้ (Username) <span class="text-red">*</span></label>
                  <q-input
                    v-model="registerForm.username"
                    outlined
                    dense
                    bg-color="grey-1"
                    placeholder="ภาษาอังกฤษหรือตัวเลข เช่น Somchai123"
                    :rules="[
                      (val) => !!val || 'กรุณากรอกชื่อผู้ใช้',
                      (val) => /^[a-zA-Z0-9_.-]+$/.test(val) || 'ใช้ได้เฉพาะตัวอักษรอังกฤษ ตัวเลข _ . -'
                    ]"
                  />
                </div>

                <div>
                  <label class="field-label">ชื่อที่แสดง (Display Name)</label>
                  <q-input
                    v-model="registerForm.displayName"
                    outlined
                    dense
                    bg-color="grey-1"
                    placeholder="เช่น Somchai"
                  />
                </div>

                <div>
                  <label class="field-label">รหัสผ่าน <span class="text-red">*</span></label>
                  <q-input
                    v-model="registerForm.password"
                    outlined
                    dense
                    bg-color="grey-1"
                    :type="showRegPwd ? 'text' : 'password'"
                    placeholder="อย่างน้อย 6 ตัวอักษร"
                    :rules="[
                      (val) => !!val || 'กรุณากรอกรหัสผ่าน',
                      (val) => val.length >= 6 || 'รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร'
                    ]"
                  >
                    <template #append>
                      <q-icon
                        :name="showRegPwd ? 'visibility_off' : 'visibility'"
                        class="cursor-pointer"
                        color="grey-6"
                        @click="showRegPwd = !showRegPwd"
                      />
                    </template>
                  </q-input>
                </div>

                <div>
                  <label class="field-label">ยืนยันรหัสผ่าน <span class="text-red">*</span></label>
                  <q-input
                    v-model="registerForm.confirmPassword"
                    outlined
                    dense
                    bg-color="grey-1"
                    :type="showRegPwd ? 'text' : 'password'"
                    placeholder="กรอกรหัสผ่านอีกครั้ง"
                    :rules="[
                      (val) => !!val || 'กรุณายืนยันรหัสผ่าน',
                      (val) => val === registerForm.password || 'รหัสผ่านไม่ตรงกัน'
                    ]"
                  />
                </div>

                <div class="q-pt-xs">
                  <q-btn
                    unelevated
                    no-caps
                    type="submit"
                    icon="person_add"
                    label="สร้างบัญชีและเข้าใช้งาน"
                    :loading="loading"
                    class="full-width auth-submit-btn text-weight-bold"
                  />
                </div>
              </q-form>
            </q-tab-panel>
          </q-tab-panels>
        </q-card>
      </q-page>
    </q-page-container>
  </q-layout>
</template>

<script setup>
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import { useAuthStore } from '../stores/authStore'

const route = useRoute()
const router = useRouter()
const $q = useQuasar()
const authStore = useAuthStore()

const tab = ref('login')
const loading = ref(false)
const showLoginPwd = ref(false)
const showRegPwd = ref(false)

const loginForm = ref({
  username: '',
  password: ''
})

const registerForm = ref({
  username: '',
  displayName: '',
  password: '',
  confirmPassword: ''
})

const onLogin = async () => {
  loading.value = true
  try {
    await authStore.login(loginForm.value)
    $q.notify({
      message: 'เข้าสู่ระบบสำเร็จ',
      color: 'indigo-9',
      icon: 'check_circle',
      position: 'bottom-right'
    })
    const redirect = route.query.redirect ? String(route.query.redirect) : '/bookmarks'
    router.push(redirect)
  } catch (err) {
    $q.notify({
      message: err.message || 'เข้าสู่ระบบไม่สำเร็จ',
      color: 'negative',
      icon: 'error'
    })
  } finally {
    loading.value = false
  }
}

const onRegister = async () => {
  if (registerForm.value.password.length < 6) {
    $q.notify({
      message: 'รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร',
      color: 'negative',
      icon: 'error'
    })
    return
  }

  loading.value = true
  try {
    await authStore.register(registerForm.value)
    $q.notify({
      message: 'สมัครสมาชิกสำเร็จ ยินดีต้อนรับสู่ LinkBox!',
      color: 'indigo-9',
      icon: 'check_circle',
      position: 'bottom-right'
    })
    router.push('/bookmarks')
  } catch (err) {
    $q.notify({
      message: err.message || 'สมัครสมาชิกไม่สำเร็จ',
      color: 'negative',
      icon: 'error'
    })
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.login-bg {
  background-color: #f8fafc;
  min-height: 100vh;
}
.auth-card {
  width: 100%;
  max-width: 420px;
  border-radius: 20px;
  border: 1px solid #e2e8f0;
  background-color: #ffffff;
  box-shadow: none !important;
}
.brand-icon {
  width: 52px;
  height: 52px;
  border-radius: 14px;
  background-color: #3730a3;
  box-shadow: none !important;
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
.auth-submit-btn {
  height: 44px;
  border-radius: 12px;
  background-color: #3730a3 !important;
  color: #ffffff !important;
  font-size: 15px;
  letter-spacing: 0.01em;
  box-shadow: none !important;
  transition: background-color 0.18s ease;
}
.auth-submit-btn:hover {
  background-color: #312e81 !important;
  box-shadow: none !important;
}
.auth-submit-btn:active {
  background-color: #1e1b4b !important;
  box-shadow: none !important;
}
.auth-submit-btn::before,
.auth-submit-btn::after {
  box-shadow: none !important;
}
.auth-submit-btn :deep(.q-focus-helper) {
  display: none !important;
}
</style>