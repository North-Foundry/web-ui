<script setup lang="ts" generic="T extends Record<string, any>">
/**
 * An accessible tree of nested items, on Reka UI's tree: arrow keys move and open branches, Enter
 * and Space select, and a click selects a row and opens or closes its branch. With `multiple`, a click
 * on the chevron only opens or closes the branch and one elsewhere on the row only selects, since
 * looking inside a branch must not change what is chosen.
 *
 * Every row carries its indent columns as `tree-view-guide` cells, each told by `data-guide` which
 * connector it draws, so each theme has lines of its own without changing the markup.
 * `:lines="false"` turns them off in every theme: the columns go blank and only indent.
 *
 * The large size is for trees people work in rather than browse: each row has room for a
 * description and for controls, such as one that adds a child.
 */
import { ChevronRight, File, Folder, FolderOpen } from '@lucide/vue'
import { reactiveOmit } from '@vueuse/core'
import { TreeItem, TreeRoot, useForwardPropsEmits } from 'reka-ui'
import type { HTMLAttributes } from 'vue'

import { cn } from '../../lib/utils'
import {
  treeViewActionsClasses,
  treeViewChevronClasses,
  treeViewClasses,
  treeViewContentClasses,
  treeViewDescriptionClasses,
  treeViewGuideClasses,
  treeViewIconClasses,
  treeViewItemClasses,
  treeViewLabelClasses,
  treeViewRows,
  treeViewToggleClasses
} from './TreeView'

const props = withDefaults(defineProps<{
  /** The root items. */
  items: T[],
  /** A stable, unique key per item; expanded branches are tracked by it. */
  getKey: (item: T) => string,
  /** An item's children. Defaults to its `children` field. */
  getChildren?: (item: T) => T[] | undefined,
  /** The text shown for an item. Defaults to its `label`, `title` or `name`, then its key. */
  getLabel?: (item: T) => string,
  /** The selected item, or items when `multiple` is set. */
  modelValue?: T | T[],
  /** The initial selection when the tree is not controlled. */
  defaultValue?: T | T[],
  /** Keys of the open branches. */
  expanded?: string[],
  /** Keys of the branches open at first when the tree is not controlled. */
  defaultExpanded?: string[],
  /** Allows more than one selected item. */
  multiple?: boolean,
  /** Whether selecting a row adds to the selection or replaces it. */
  selectionBehavior?: 'toggle' | 'replace',
  /** Selecting a branch also selects its descendants. */
  propagateSelect?: boolean,
  /** Selecting every child also selects the branch. */
  bubbleSelect?: boolean,
  /** `lg` gives rows room for a description and actions. */
  size?: 'default' | 'lg',
  /** The second line of a large row. */
  getDescription?: (item: T) => string | undefined,
  /** Joins the rows with connector lines, drawn in the theme's own style. */
  lines?: boolean,
  /** Disables the whole tree. */
  disabled?: boolean,
  class?: HTMLAttributes['class']
}>(), { lines: true })

const emits = defineEmits<{
  'update:modelValue': [value: T | T[]],
  'update:expanded': [value: string[]]
}>()

defineSlots<{
  /** Replaces a row's icon and label. */
  item?: (props: {
    item: T,
    level: number,
    hasChildren: boolean,
    isExpanded: boolean,
    isSelected: boolean
  }) => unknown,
  /** Controls at the end of a row. Using them neither selects the row nor opens its branch. */
  actions?: (props: { item: T, isSelected: boolean }) => unknown
}>()

const delegatedProps = reactiveOmit(props, 'class', 'getLabel', 'getDescription', 'size', 'lines')
const forwarded = useForwardPropsEmits(delegatedProps, emits)

/**
 * The text of an item: the caller's choice, else the usual label fields, else its key.
 */
function labelOf(item: T): string {
  if (props.getLabel) {
    return props.getLabel(item)
  }
  return String(item.label ?? item.title ?? item.name ?? props.getKey(item))
}

/**
 * Cancels the half of a click that is not meant in a tree with several choices: opening the branch
 * when the row was clicked, selecting the row when its chevron was. Keys do one thing already.
 */
function keepApart(action: 'select' | 'toggle', event: CustomEvent<{ originalEvent: Event }>): void {
  const click = event.detail.originalEvent
  if (!props.multiple || click.type !== 'click') {
    return
  }
  const onChevron = (click.target as Element).closest('[data-slot=tree-view-toggle][data-branch]') !== null
  if (onChevron !== (action === 'toggle')) {
    event.preventDefault()
  }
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
      :data-size="size ?? 'default'"
      :class="treeViewItemClasses"
      @select="keepApart('select', $event)"
      @toggle="keepApart('toggle', $event)"
    >
      <span
        v-for="(guide, column) in row.guides"
        :key="column"
        data-slot="tree-view-guide"
        :data-guide="lines ? guide : 'blank'"
        aria-hidden="true"
        :class="treeViewGuideClasses"
      />

      <span
        data-slot="tree-view-toggle"
        :data-branch="row.item.hasChildren ? '' : undefined"
        :data-lines="lines ? '' : undefined"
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
        <span
          v-if="size === 'lg'"
          data-slot="tree-view-content"
          :class="treeViewContentClasses"
        >
          <span
            data-slot="tree-view-label"
            :class="cn(treeViewLabelClasses, 'max-w-full')"
          >
            {{ labelOf(row.item.value as T) }}
          </span>
          <span
            v-if="getDescription?.(row.item.value as T)"
            data-slot="tree-view-description"
            :class="treeViewDescriptionClasses"
          >
            {{ getDescription(row.item.value as T) }}
          </span>
        </span>
        <component
          :is="row.item.hasChildren ? (isExpanded ? FolderOpen : Folder) : File"
          v-else
          data-slot="tree-view-icon"
          aria-hidden="true"
          :class="treeViewIconClasses"
        />
        <span
          v-if="size !== 'lg'"
          data-slot="tree-view-label"
          :class="treeViewLabelClasses"
        >
          {{ labelOf(row.item.value as T) }}
        </span>
      </slot>

      <span
        v-if="$slots.actions"
        data-slot="tree-view-actions"
        :class="treeViewActionsClasses"
        @click.stop
        @keydown.stop
      >
        <slot
          name="actions"
          :item="row.item.value as T"
          :is-selected="isSelected"
        />
      </span>
    </TreeItem>
  </TreeRoot>
</template>
