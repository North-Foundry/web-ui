<script setup lang="ts">
/**
 * A mailbox with its own ident. The two are views of a stack with the `tube` animation, so the ident
 * shuts to a line and the mailbox opens from it. With reduced motion there is no ident, nor a button
 * to see it again.
 */
import { ArrowLeft, Inbox, RotateCcw } from '@lucide/vue'
import { computed, ref } from 'vue'

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  Field,
  FieldLabel,
  Input,
  Progress,
  Spinner,
  Switch,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  ViewStack,
  ViewStackItem
} from '@north-foundry/web-ui'

import IdentOpening from './IdentOpening.vue'
import IdentWord from './IdentWord.vue'

interface Message {
  id: string,
  from: string,
  subject: string,
  body: string,
  unread?: boolean,
  bounced?: boolean
}

const messages: Message[] = [
  {
    id: 'ident',
    from: 'Elena Ricci',
    subject: 'The new ident is ready, watch it tonight',
    body: 'The backlit cards are filmed. The rings open from the middle, then the word lights up. It goes out tonight, before the film.',
    unread: true
  },
  {
    id: 'invoice',
    from: 'Billing',
    subject: 'Invoice NF-1042, December',
    body: 'Your invoice for December is ready. There is nothing to do: it is paid from your account on the 31st.',
    unread: true
  },
  {
    id: 'tickets',
    from: 'New Theatre',
    subject: 'Your two tickets for Saturday',
    body: 'Row F, seats 11 and 12. Doors open at half past seven.',
    bounced: true
  },
  {
    id: 'photos',
    from: 'Marco Villa',
    subject: 'Photos of the towers, all three',
    body: 'I took them at dusk, when the lights come on. The second one would make a good title card.'
  },
  {
    id: 'support',
    from: 'Support',
    subject: 'We answered your request',
    body: 'The aerial on the roof had turned in the wind. We set it straight this morning.'
  }
]

const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches

const programme = ref(still ? 'mail' : 'ident')
const opened = ref<string>()
const lastOpened = ref(messages[0].id)
const name = ref('Elena Ricci')
const notify = ref(true)
const showIdent = ref(false)

/** What the message view shows, also while it leaves. */
const message = computed(() => messages.find(({ id }) => id === lastOpened.value) ?? messages[0])

/**
 * Opens a message in place of the list.
 */
function open(id: string): void {
  lastOpened.value = id
  opened.value = id
}
</script>

<template>
  <ViewStack
    :view="programme"
    animation="tube"
  >
    <ViewStackItem value="ident">
      <IdentOpening @end="programme = 'mail'" />
    </ViewStackItem>

    <ViewStackItem value="mail">
      <main class="mx-auto flex min-h-dvh w-full max-w-4xl flex-col gap-6 p-5 sm:p-10">
        <header class="flex flex-wrap items-center justify-between gap-4">
          <h1 class="m-0">
            <span class="sr-only">Post</span>
            <svg
              viewBox="0 -8 352 158"
              aria-hidden="true"
              class="logo h-20 w-45 overflow-visible"
            >
              <IdentWord />
            </svg>
          </h1>
          <Button
            v-if="!still"
            id="ident-again"
            variant="outline"
            @click="programme = 'ident'"
          >
            <RotateCcw />
            Play the ident
          </Button>
        </header>

        <div
          aria-hidden="true"
          class="stripes h-7"
        />

        <Tabs
          default-value="inbox"
          variant="border"
        >
          <TabsList variant="border">
            <TabsTrigger value="inbox">Inbox</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
            <TabsTrigger value="off-air">Off air</TabsTrigger>
          </TabsList>

          <TabsContent
            value="inbox"
            variant="border"
          >
            <ViewStack
              :view="opened ? 'message' : 'list'"
              animation="tube"
            >
              <ViewStackItem
                value="list"
                class="flex flex-col gap-6"
              >
                <ul class="flex flex-col">
                  <li
                    v-for="item in messages"
                    :key="item.id"
                    class="border-b border-rule"
                  >
                    <button
                      :id="`message-${item.id}`"
                      type="button"
                      class="
                        grid w-full cursor-pointer grid-cols-[1.25rem_1fr_auto] items-center gap-x-3
                        rounded px-2 py-3 text-start outline-none hover:bg-accent
                        focus-visible:outline-2 focus-visible:-outline-offset-2
                        focus-visible:outline-ring
                        sm:grid-cols-[1.25rem_9rem_1fr_auto]
                      "
                      @click="open(item.id)"
                    >
                      <span
                        :class="item.unread && 'target'"
                        class="size-5"
                      >
                        <span
                          v-if="item.unread"
                          class="sr-only"
                        >Unread</span>
                      </span>
                      <span class="name truncate">{{ item.from }}</span>
                      <span
                        class="
                          col-start-2 row-start-2 truncate text-muted-foreground
                          sm:col-start-3 sm:row-start-1
                        "
                      >
                        {{ item.subject }}
                      </span>
                      <Badge :variant="item.bounced ? 'destructive' : 'outline'">
                        {{ item.bounced ? 'Bounced' : 'Delivered' }}
                      </Badge>
                    </button>
                  </li>
                </ul>
                <div class="flex flex-wrap gap-3">
                  <Button>Write</Button>
                  <Button variant="outline">Refresh</Button>
                </div>
              </ViewStackItem>

              <ViewStackItem value="message">
                <Card>
                  <CardHeader>
                    <CardTitle>{{ message.subject }}</CardTitle>
                    <CardDescription>{{ message.from }}, today at 20:30</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p class="max-w-prose">{{ message.body }}</p>
                  </CardContent>
                  <CardFooter class="flex flex-wrap gap-3">
                    <Button
                      id="message-back"
                      variant="outline"
                      @click="opened = undefined"
                    >
                      <ArrowLeft />
                      Inbox
                    </Button>
                    <Button>Reply</Button>
                    <AlertDialog>
                      <AlertDialogTrigger as-child>
                        <Button variant="destructive">Delete</Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Delete the message?</AlertDialogTitle>
                          <AlertDialogDescription>
                            It goes to the bin and stays there for 30 days.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction @click="opened = undefined">Delete</AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </CardFooter>
                </Card>
              </ViewStackItem>
            </ViewStack>
          </TabsContent>

          <TabsContent
            value="settings"
            variant="border"
            class="flex max-w-md flex-col gap-6"
          >
            <Field>
              <FieldLabel for="ident-name">Name</FieldLabel>
              <Input
                id="ident-name"
                v-model="name"
                autocomplete="off"
              />
            </Field>
            <Field orientation="horizontal">
              <Switch
                id="ident-notify"
                v-model="notify"
              />
              <FieldLabel for="ident-notify">Tell me when post arrives</FieldLabel>
            </Field>
            <Field orientation="horizontal">
              <Switch
                id="ident-show"
                v-model="showIdent"
              />
              <FieldLabel for="ident-show">Show the ident at the start</FieldLabel>
            </Field>
            <div class="flex flex-col gap-2">
              <span
                id="ident-space"
                class="name"
              >Space used: 68%</span>
              <Progress
                :model-value="68"
                aria-labelledby="ident-space"
              />
            </div>
          </TabsContent>

          <TabsContent
            value="off-air"
            variant="border"
            class="grid gap-6 sm:grid-cols-2"
          >
            <Empty class="border">
              <EmptyHeader>
                <EmptyMedia variant="icon"><Inbox /></EmptyMedia>
                <EmptyTitle>No post</EmptyTitle>
                <EmptyDescription>When something arrives, it lights up here.</EmptyDescription>
              </EmptyHeader>
            </Empty>
            <Empty class="border">
              <EmptyHeader>
                <Spinner class="size-20 text-(--id-stripe-2)" />
                <EmptyTitle>One moment</EmptyTitle>
                <EmptyDescription>Looking for your messages.</EmptyDescription>
              </EmptyHeader>
            </Empty>
          </TabsContent>
        </Tabs>
      </main>
    </ViewStackItem>
  </ViewStack>
</template>

<style scoped>
.logo {
  filter: var(--id-halo);
}

.name {
  font-family: var(--id-display);
  font-weight: 600;
}

/* The four stripes under the word, cut at a slant where they end. */
.stripes {
  background: linear-gradient(
    var(--id-stripe-1) 0 14%,
    transparent 0 21%,
    var(--id-stripe-2) 0 39%,
    transparent 0 46%,
    var(--id-stripe-3) 0 67%,
    transparent 0 74%,
    var(--id-stripe-4) 0
  );
  clip-path: polygon(0 0, 100% 0, calc(100% - 26px) 100%, 0 100%);
}

/* An unread message is a small target. */
.target {
  border-radius: 50%;
  background: radial-gradient(
    var(--id-stripe-1) 0 3px,
    transparent 3.5px 5px,
    var(--id-stripe-2) 5.5px 7px,
    transparent 7.5px 8px,
    var(--id-stripe-3) 8.5px 10px,
    transparent 10.5px
  );
  filter: var(--id-halo);
}
</style>
