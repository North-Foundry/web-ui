<script setup lang="ts">
import { Button } from '@north-foundry/web-ui/button';
import { CodeEditor } from '@north-foundry/web-ui/code-editor';
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@north-foundry/web-ui/dialog';
import { Label } from '@north-foundry/web-ui/label';
import { ref } from 'vue';

import { recipe, recipeLanguage } from './recipe';

const text = ref(recipe);
</script>

<template>
  <Dialog>
    <DialogTrigger as-child><Button>Edit the recipe</Button></DialogTrigger>
    <DialogContent size="lg">
      <DialogHeader>
        <DialogTitle>Recipe</DialogTitle>
        <DialogDescription>Completions are not cut by the edge of the dialog.</DialogDescription>
      </DialogHeader>
      <DialogBody>
        <div class="grid gap-2">
          <Label for="recipe-dialog">Steps</Label>
          <CodeEditor
            id="recipe-dialog"
            v-model="text"
            :extensions="recipeLanguage"
            :max-rows="12"
            indent-with-tab
          />
        </div>
      </DialogBody>
    </DialogContent>
  </Dialog>
</template>
