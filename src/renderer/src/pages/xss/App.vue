<template>
  <div class="wrap">
    <h1>￡¥₩$※■￡¥₩$※■￡¥₩$※■￡¥₩$※■￡¥₩$※■￡¥₩$※■</h1>
  </div>
</template>

<style scoped>
:global(html),
:global(body) {
  margin: 0;
  padding: 0;
  background: #000;
  color: #f00;
  font-family: monospace;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}
.wrap {
  text-align: center;
  animation: glitch 0.15s infinite;
}
h1 {
  font-size: clamp(3rem, 12vw, 9rem);
  line-height: 1;
  letter-spacing: 0.05em;
  text-shadow: 2px 0 #f00, -2px 0 #0ff;
}
@keyframes glitch {
  0%   { transform: translate(0); filter: none; }
  20%  { transform: translate(-4px, 2px); filter: hue-rotate(90deg); }
  40%  { transform: translate(4px, -2px); filter: hue-rotate(180deg); }
  60%  { transform: translate(-2px, 4px); filter: hue-rotate(270deg); }
  80%  { transform: translate(2px, -4px); filter: hue-rotate(360deg); }
  100% { transform: translate(0); filter: none; }
}
</style>
