<script setup lang="ts">
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from '@north-foundry/web-ui'
</script>

<template>
  <div class="h-80 w-2xl max-w-full rounded border text-control">
    <ResizablePanelGroup direction="horizontal">
      <ResizablePanel
        :default-size="30"
        :min-size="20"
        collapsible
      >
        <div class="flex h-full items-center justify-center p-4">Folders</div>
      </ResizablePanel>
      <ResizableHandle
        with-handle
        aria-label="Resize folders"
      />
      <ResizablePanel
        :default-size="70"
        :min-size="30"
      >
        <ResizablePanelGroup direction="vertical">
          <ResizablePanel
            :default-size="40"
            :min-size="20"
          >
            <div class="flex h-full items-center justify-center p-4">Messages</div>
          </ResizablePanel>
          <ResizableHandle aria-label="Resize messages" />
          <ResizablePanel
            :default-size="60"
            :min-size="20"
          >
            <div class="flex h-full items-center justify-center p-4">Preview</div>
          </ResizablePanel>
        </ResizablePanelGroup>
      </ResizablePanel>
    </ResizablePanelGroup>
  </div>
</template>
