<script setup lang="ts">
import { computed, ref } from 'vue'
import AppIcon from '~/components/atoms/AppIcon.vue'
import { usePageSeo } from '~/composables/usePageSeo'

definePageMeta({ name: 'help', compactHeader: true, title: 'Yardım Merkezi' })

usePageSeo({
  title: 'Yardım Merkezi',
  description: 'Rezervasyon, iptal, ödeme ve ev sahipliği hakkında sık sorulan sorular ve rehberler.',
})

const audience = ref<'guest' | 'host'>('guest')
const q = ref('')
const openId = ref<number | null>(null)

const articles = [
  { a: 'guest', t: 'Rezervasyonumu nasıl iptal ederim?', b: 'Seyahatler sayfasından ilgili rezervasyonu açın ve "Rezervasyonu iptal et" düğmesini kullanın. İade tutarı ilanın iptal politikasına göre hesaplanır.' },
  { a: 'guest', t: 'Ödeme ne zaman alınır?', b: 'Onaylama sayfasında "şimdi öde" veya "sonra öde" seçeneklerinden birini seçebilirsiniz. Bu demoda gerçek bir ödeme alınmaz.' },
  { a: 'guest', t: 'Ev sahibiyle nasıl iletişime geçerim?', b: 'İlan sayfasındaki "Ev sahibine mesaj gönderin" düğmesini veya Mesajlar sayfasını kullanın.' },
  { a: 'guest', t: 'Favori listesi nasıl oluşturulur?', b: 'Herhangi bir ilandaki kalp simgesine tıklayın ve yeni bir liste oluşturun.' },
  { a: 'host', t: 'İlanımı nasıl oluştururum?', b: '"Evinizi Yuva\'ya taşıyın" sayfasından Yuva Kurulumu sihirbazını başlatın.' },
  { a: 'host', t: 'Fiyatımı nasıl belirlerim?', b: 'Kurulum sihirbazının fiyat adımında gecelik fiyatınızı belirleyin; tahmini kazancınız otomatik hesaplanır.' },
  { a: 'host', t: 'Takvimimi nasıl yönetirim?', b: 'Müsait olmadığınız tarihleri takviminizden kapatabilirsiniz (demo kapsamında simüle edilir).' },
] as const

const results = computed(() =>
  articles.filter((x) => x.a === audience.value && (!q.value || x.t.toLocaleLowerCase('tr-TR').includes(q.value.toLocaleLowerCase('tr-TR')))),
)
</script>

<template>
  <div>
    <section class="bg-soft py-16">
      <div class="container-narrow max-w-[760px]! text-center">
        <h1 class="text-4xl font-bold">Merhaba, size nasıl yardımcı olabiliriz?</h1>
        <label class="mt-8 flex items-center gap-3 rounded-full bg-white px-6 py-4 shadow-search ring-1 ring-line">
          <AppIcon name="Search" :size="20" />
          <input v-model="q" class="w-full outline-none" placeholder="Nasıl yapılır makalelerinde arama yapın" />
        </label>
      </div>
    </section>
    <section class="container-narrow max-w-[960px]! py-12">
      <div class="mb-8 flex gap-6 border-b border-line">
        <button class="-mb-px border-b-2 py-3 font-semibold" :class="audience === 'guest' ? 'border-ink' : 'border-transparent text-muted'" @click="audience = 'guest'">Misafir</button>
        <button class="-mb-px border-b-2 py-3 font-semibold" :class="audience === 'host' ? 'border-ink' : 'border-transparent text-muted'" @click="audience = 'host'">Ev sahibi</button>
      </div>
      <h2 class="mb-4 text-[22px] font-semibold">Önerilen makaleler</h2>
      <div class="divide-y divide-line">
        <div v-for="(x, i) in results" :key="x.t">
          <button class="flex w-full items-center justify-between py-5 text-left font-semibold" :aria-expanded="openId === i" @click="openId = openId === i ? null : i">
            {{ x.t }} <AppIcon :name="openId === i ? 'ChevronUp' : 'ChevronDown'" :size="18" />
          </button>
          <p v-if="openId === i" class="pb-5 text-muted">{{ x.b }}</p>
        </div>
        <p v-if="!results.length" class="py-6 text-muted">Sonuç bulunamadı.</p>
      </div>
    </section>
  </div>
</template>
