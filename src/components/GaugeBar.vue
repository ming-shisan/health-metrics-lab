<script setup>
import { computed } from 'vue'

const props = defineProps({
  min: { type: Number, required: true },
  max: { type: Number, required: true },
  value: { type: Number, default: null },
  segments: { type: Array, default: () => [] },
  ticks: { type: Array, default: () => [] }
})

const span = computed(() => props.max - props.min || 1)

const pct = (v) => `${Math.min(100, Math.max(0, ((v - props.min) / span.value) * 100))}%`

const widthOf = (s) => pct(s.to) + ' - ' + pct(s.from)

const markerLeft = computed(() => {
  if (props.value == null) return '0%'
  return pct(props.value)
})

const showMarker = computed(
  () => props.value != null && props.value >= props.min && props.value <= props.max
)
</script>

<template>
  <div class="gauge">
    <div class="track">
      <div
        v-for="s in segments"
        :key="s.from + '-' + s.to"
        class="seg"
        :style="{ background: s.color, left: pct(s.from), width: `calc(${pct(s.to)} - ${pct(s.from)})` }"
        :title="s.label"
      ></div>
      <div v-if="showMarker" class="marker" :style="{ left: markerLeft }"></div>
    </div>
    <div class="ticks">
      <span
        v-for="t in ticks"
        :key="t"
        class="tick"
        :style="{ left: pct(t) }"
      >{{ t }}</span>
    </div>
    <div class="legend" v-if="segments.length">
      <span v-for="s in segments" :key="s.label" class="legend-item">
        <i :style="{ background: s.color }"></i>{{ s.label }}
      </span>
    </div>
  </div>
</template>

<style scoped>
.gauge {
  margin-top: 6px;
}

.track {
  position: relative;
  height: 12px;
  border-radius: 999px;
  background: #edf4f3;
  overflow: visible;
}

.seg {
  position: absolute;
  top: 0;
  height: 100%;
  transition: opacity 0.2s;
}

.seg:first-of-type {
  border-radius: 999px 0 0 999px;
}

.seg:last-of-type {
  border-radius: 0 999px 999px 0;
}

.marker {
  position: absolute;
  top: -7px;
  width: 4px;
  height: 26px;
  border-radius: 2px;
  background: var(--ink);
  transform: translateX(-2px);
  transition: left 0.4s cubic-bezier(0.34, 1.4, 0.64, 1);
}

.marker-label {
  position: absolute;
  bottom: 26px;
  left: 50%;
  transform: translateX(-50%);
  padding: 2px 7px;
  border-radius: 6px;
  background: var(--ink);
  color: #fff;
  font-family: var(--mono);
  font-size: 11px;
  white-space: nowrap;
}.ticks {
  position: relative;
  height: 20px;
  margin-top: 4px;
}

.tick {
  position: absolute;
  top: 0;
  transform: translateX(-50%);
  font-family: var(--mono);
  font-size: 10.5px;
  color: var(--muted);
}

.legend {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 2px;
  font-size: 12px;
  color: var(--ink-soft);
}

.legend-item {
  display: inline-flex;
  align-items: center;
  gap: 5px;
}

.legend-item i {
  width: 9px;
  height: 9px;
  border-radius: 3px;
}
</style>
