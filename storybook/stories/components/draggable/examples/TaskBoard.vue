<script setup lang="ts">
/**
 * A team's task board. A task moves to another column by dragging it, or with its menu; a column
 * that has reached its limit sends it back.
 */
import { Ellipsis } from '@lucide/vue'
import { ref } from 'vue'

import {
  Avatar,
  Badge,
  Button,
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
  Draggable,
  Droppable,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
  ScrollArea,
  ScrollBar,
  type SoftLeaving
} from '@north-foundry/web-ui'

const props = defineProps<{
  disabled: boolean,
  softLanding: boolean,
  leaving: Required<SoftLeaving>['effect'],
  /** Milliseconds a task takes to leave; without it, those of the effect. */
  leavingDuration?: number
}>()

interface Column {
  name: string,
  limit?: number
}

interface Task {
  title: string,
  area: string,
  assignee: string,
  column: string
}

const columns: Column[] = [{ name: 'To do' }, { name: 'In review', limit: 2 }, { name: 'Done' }]

const tasks = ref<Task[]>([
  { title: 'Export invoices', area: 'Billing', assignee: 'Ada Lovelace', column: 'To do' },
  { title: 'Reset a password', area: 'Accounts', assignee: 'Alan Turing', column: 'To do' },
  { title: 'Search by date', area: 'Search', assignee: 'Grace Hopper', column: 'To do' },
  { title: 'Dark mode', area: 'Settings', assignee: 'Alan Turing', column: 'In review' },
  { title: 'Sign in with a passkey', area: 'Accounts', assignee: 'Ada Lovelace', column: 'Done' }
])

/**
 * The tasks in a column, the last to arrive at the bottom.
 */
function tasksIn(column: Column): Task[] {
  return tasks.value.filter((task) => task.column === column.name)
}

/**
 * Whether a task can move to a column: not the one it is in, nor one that is full.
 */
function accepts(column: Column, task: Task): boolean {
  return column.name !== task.column && tasksIn(column).length < (column.limit ?? Infinity)
}

/**
 * Moves a task to the bottom of a column.
 */
function move(column: Column, task: Task): void {
  tasks.value = tasks.value.filter((other) => other !== task)
  tasks.value.push({ ...task, column: column.name })
}
</script>

<template>
  <!-- Columns never get too narrow to read: past that, the board scrolls. Its padding leaves room
    for the ring of a column under the pointer. -->
  <ScrollArea class="w-222 max-w-[94vw]">
    <div class="grid grid-cols-[repeat(3,minmax(16rem,1fr))] gap-3 p-1 pb-4">
      <Droppable
        v-for="column in columns"
        :key="column.name"
        :value="column"
        as-child
      >
        <Card
          size="sm"
          class="min-h-104"
        >
          <CardHeader>
            <CardTitle as="h2">{{ column.name }}</CardTitle>
            <CardAction>
              <Badge
                variant="secondary"
                class="tabular-nums"
              >
                {{ tasksIn(column).length }}<template v-if="column.limit"> / {{ column.limit }}</template>
              </Badge>
            </CardAction>
          </CardHeader>

          <CardContent class="flex flex-col gap-2">
            <Draggable
              v-for="task in tasksIn(column)"
              :key="task.title"
              :value="task"
              :accepts="accepts"
              :disabled="props.disabled"
              :soft-landing="props.softLanding"
              :soft-leaving="{ effect: props.leaving, duration: props.leavingDuration }"
              class="rounded bg-background"
              @drop="move"
            >
              <Item
                variant="outline"
                size="sm"
              >
                <ItemMedia class="h-auto max-sm:hidden">
                  <Avatar
                    :name="task.assignee"
                    labelled
                  />
                </ItemMedia>
                <ItemContent>
                  <ItemTitle>{{ task.title }}</ItemTitle>
                  <ItemDescription>{{ task.area }}</ItemDescription>
                </ItemContent>
                <ItemActions>
                  <DropdownMenu>
                    <DropdownMenuTrigger as-child>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        :aria-label="`Move ${task.title}`"
                        :disabled="props.disabled"
                        @pointerdown.stop
                      >
                        <Ellipsis />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuLabel>Move to</DropdownMenuLabel>
                      <DropdownMenuItem
                        v-for="other in columns"
                        :key="other.name"
                        :disabled="!accepts(other, task)"
                        @select="move(other, task)"
                      >
                        {{ other.name }}
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </ItemActions>
              </Item>
            </Draggable>
          </CardContent>
        </Card>
      </Droppable>
    </div>
    <ScrollBar orientation="horizontal" />
  </ScrollArea>
</template>
