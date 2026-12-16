<script setup lang="ts" generic="T extends Record<string, any>">
/**
 * An accessible tree of nested items, on Reka UI's tree: arrow keys move and open branches, Enter
 * and Space select, and a click selects a row and opens or closes its branch.
 *
 * Every row carries its indent columns as `tree-view-guide` cells, each told by `data-guide` which
 * connector it would draw, so a theme can add the dotted lines of a classic tree without changing
 * the markup. The default theme only indents with them.
 */
import { ChevronRight, File, Folder, FolderOpen } from '@lucide/vue';
import { reactiveOmit } from '@vueuse/core';
import { TreeItem, TreeRoot, useForwardPropsEmits } from 'reka-ui';
import type { HTMLAttributes } from 'vue';

import { cn } from '../../lib/utils';
import {
  treeViewChevronClasses,
  treeViewClasses,
  treeViewGuideClasses,
  treeViewIconClasses,
  treeViewItemClasses,
  treeViewLabelClasses,
  treeViewRows,
  treeViewToggleClasses,
} from './TreeView';

const props = defineProps<{
  /** The root items. */
  items: T[];
  /** A stable, unique key per item; expanded branches are tracked by it. */
  getKey: (item: T) => string;
  /** An item's children. Defaults to its `children` field. */
  getChildren?: (item: T) => T[] | undefined;
  /** The text shown for an item. Defaults to its `label`, `title` or `name`, then its key. */
  getLabel?: (item: T) => string;
  /** The selected item, or items when `multiple` is set. */
  modelValue?: T | T[];
  /** The initial selection when the tree is not controlled. */
  defaultValue?: T | T[];
  /** Keys of the open branches. */
  expanded?: string[];
  /** Keys of the branches open at first when the tree is not controlled. */
  defaultExpanded?: string[];
  /** Allows more than one selected item. */
  multiple?: boolean;
  /** Whether selecting a row adds to the selection or replaces it. */
  selectionBehavior?: 'toggle' | 'replace';
  /** Selecting a branch also selects its descendants. */
  propagateSelect?: boolean;
  /** Selecting every child also selects the branch. */
  bubbleSelect?: boolean;
  /** Disables the whole tree. */
  disabled?: boolean;
  class?: HTMLAttributes['class'];
}>();

const emits = defineEmits<{
  'update:modelValue': [value: T | T[]];
  'update:expanded': [value: string[]];
}>();

defineSlots<{
  /** Replaces a row's icon and label. */
  item?: (props: {
    item: T;
    level: number;
    hasChildren: boolean;
    isExpanded: boolean;
    isSelected: boolean;
  }) => unknown;
}>();

const delegatedProps = reactiveOmit(props, 'class', 'getLabel');
const forwarded = useForwardPropsEmits(delegatedProps, emits);

/**
 * The text of an item: the caller's choice, else the usual label fields, else its key.
 */
function labelOf(item: T): string {
  if (props.getLabel) {
    return props.getLabel(item);
  }
  return String(item.label ?? item.title ?? item.name ?? props.getKey(item));
}
</script>

<template>
  <TreeRoot
    v-slot="{ flattenItems }"
    data-slot="tree-view"
    v-bind="forwarded"
    :items="props.items"
    :get-key="props.getKey"
    :class="cn(treeViewClasses, props.class)"
  >
    <TreeItem
      v-for="row in treeViewRows(flattenItems)"
      :key="row.item._id"
      v-slot="{ isExpanded, isSelected }"
      v-bind="row.item.bind"
      data-slot="tree-view-item"
      :class="treeViewItemClasses"
    >
      <span
        v-for="(guide, column) in row.guides"
        :key="column"
        data-slot="tree-view-guide"
        :data-guide="guide"
        aria-hidden="true"
        :class="treeViewGuideClasses"
      />

      <span
        data-slot="tree-view-toggle"
        :data-branch="row.item.hasChildren ? '' : undefined"
        aria-hidden="true"
        :class="treeViewToggleClasses"
      >
        <ChevronRight
          v-if="row.item.hasChildren"
          data-slot="tree-view-chevron"
          :class="cn(treeViewChevronClasses, isExpanded && 'rotate-90')"
        />
      </span>

      <slot
        name="item"
        :item="row.item.value as T"
        :level="row.item.level"
        :has-children="row.item.hasChildren"
        :is-expanded="isExpanded"
        :is-selected="isSelected"
      >
        <component
          :is="row.item.hasChildren ? (isExpanded ? FolderOpen : Folder) : File"
          data-slot="tree-view-icon"
          aria-hidden="true"
          :class="treeViewIconClasses"
        />
        <span data-slot="tree-view-label" :class="treeViewLabelClasses">
          {{ labelOf(row.item.value as T) }}
        </span>
      </slot>
    </TreeItem>
  </TreeRoot>
</template>
