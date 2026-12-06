<script setup>
// App 现在只是一个纯路由出口容器。
// 前台（/、/post/:id、/about）和后台（/admin）各自有独立的 Layout，
// 互不共享导航、页脚和样式，实现前后台物理隔离。
</script>

<template>
  <router-view />
</template>