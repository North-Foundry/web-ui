<script setup lang="ts">
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from '@north-foundry/web-ui'
</script>

<template>
  <div class="h-64 w-xl max-w-full rounded border text-control">
    <ResizablePanelGroup direction="vertical">
      <ResizablePanel
        :default-size="40"
        :min-size="20"
      >
        <div class="flex h-full items-center justify-center p-4">Messages</div>
      </ResizablePanel>
      <ResizableHandle
        with-handle
        aria-label="Resize messages"
      />
      <ResizablePanel
        :default-size="60"
        :min-size="20"
      >
        <div class="flex h-full items-center justify-center p-4">Preview</div>
      </ResizablePanel>
    </ResizablePanelGroup>
  </div>
</template>
