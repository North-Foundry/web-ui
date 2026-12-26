<script setup lang="ts">
import { CodeEditor } from '@north-foundry/web-ui/code-editor'
import { Label } from '@north-foundry/web-ui/label'
import { useId } from 'vue'

import { problemsOf, recipeLanguage } from './recipe'

const id = useId()
const short = 'take rice 160g;\nif (pan.heat > 90) { stir 18min; }'
const wrong = 'take rice 160g;\nshake "well";'
const long = 'take stock "vegetable, made the day before and kept warm on the side" 700ml;'
const problems = problemsOf(wrong)
</script>

<template>
  <div class="grid gap-6">
    <div class="grid gap-2">
      <Label :for="`${id}-empty`">Empty</Label>
      <CodeEditor
        :id="`${id}-empty`"
        :extensions="recipeLanguage"
        :rows="2"
        placeholder="take rice 160g;"
      />
    </div>
    <div class="grid gap-2">
      <Label :for="`${id}-filled`">Filled</Label>
      <CodeEditor
        :id="`${id}-filled`"
        :model-value="short"
        :extensions="recipeLanguage"
        :rows="2"
      />
    </div>
    <div class="grid gap-2">
      <Label :for="`${id}-invalid`">Invalid</Label>
      <CodeEditor
        :id="`${id}-invalid`"
        :model-value="wrong"
        :extensions="recipeLanguage"
        :diagnostics="problems"
        :rows="2"
        aria-invalid="true"
      />
    </div>
    <div class="grid gap-2">
      <Label :for="`${id}-readonly`">Read-only</Label>
      <CodeEditor
        :id="`${id}-readonly`"
        :model-value="short"
        :extensions="recipeLanguage"
        :rows="2"
        readonly
      />
    </div>
    <div
      class="group grid gap-2"
      data-disabled="true"
    >
      <Label :for="`${id}-disabled`">Disabled</Label>
      <CodeEditor
        :id="`${id}-disabled`"
        :model-value="short"
        :extensions="recipeLanguage"
        :rows="2"
        disabled
      />
    </div>
    <div class="grid gap-2">
      <Label :for="`${id}-wrapping`">Wrapped, without numbers</Label>
      <CodeEditor
        :id="`${id}-wrapping`"
        :model-value="long"
        :extensions="recipeLanguage"
        :line-numbers="false"
        :rows="2"
        line-wrapping
      />
    </div>
  </div>
</template>
