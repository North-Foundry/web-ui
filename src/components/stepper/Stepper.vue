<script setup lang="ts">
/**
 * The steps of a longer task, with the current one marked. Only the steps up to the next one can be
 * chosen, unless `linear` is off. The default slot gets the current step and the functions that move
 * between steps, so the buttons of a form can live inside it. Its words come from `translate`, or
 * from the translator given with `provideUiI18n`.
 */
import { reactiveOmit } from '@vueuse/core';
import type { StepperRootEmits, StepperRootProps } from 'reka-ui';
import { StepperRoot, useForwardPropsEmits } from 'reka-ui';
import { type HTMLAttributes, shallowReactive } from 'vue';

import { type Translate, useUiI18n } from '../../lib/i18n';
import { cn } from '../../lib/utils';
import {
  provideStepperSettings,
  stepperClasses,
  type StepperMessageCode,
  type StepperMessages,
  type StepperStep,
} from './Stepper';

interface Props extends StepperRootProps {
  /**
   * Writes the messages from their codes; the provided translator when left out.
   */
  translate?: Translate;
  class?: HTMLAttributes['class'];
}

const props = withDefaults(defineProps<Props>(), { linear: true, announce: undefined });
const emits = defineEmits<StepperRootEmits>();

const delegatedProps = reactiveOmit(props, 'class', 'translate', 'announce');
const forwarded = useForwardPropsEmits(delegatedProps, emits);

const { translate } = useUiI18n({
  translate: () => props.translate,
  locale: () => undefined,
});

/**
 * Writes one of the stepper's messages, checking that it gets the parameters it needs.
 */
function say<TCode extends StepperMessageCode>(
  code: TCode,
  ...[params]: Record<never, never> extends StepperMessages[TCode]
    ? []
    : [params: StepperMessages[TCode]]
): string {
  return translate(code, { ...params });
}

/**
 * Announces the current step, unless the caller writes the sentence.
 */
function announcePosition(step: number, total: number): string {
  const own = typeof props.announce === 'function' ? props.announce(step, total) : undefined;
  return own ?? say('stepper.position', { step, total });
}

/**
 * The steps, each read when it is needed. Reka reads them once from the page, so what it says about
 * the next and the previous one can be out of date.
 */
const steps = shallowReactive(new Set<() => StepperStep>());

/**
 * Keeps a step until the returned function is called.
 */
function addStep(read: () => StepperStep): () => void {
  steps.add(read);
  return () => steps.delete(read);
}

/**
 * Whether a step exists and can be chosen.
 */
function isOpen(step: number): boolean {
  return [...steps].some((read) => read().step === step && !read().disabled);
}

/**
 * Makes a move only when the step it leads to can be chosen.
 */
function moveTo(step: number, move: () => void): void {
  if (isOpen(step)) {
    move();
  }
}

provideStepperSettings({ sayCompleted: () => say('stepper.completed'), addStep });
</script>

<template>
  <StepperRoot
    v-slot="slotProps"
    data-slot="stepper"
    :aria-label="say('stepper.label')"
    v-bind="forwarded"
    :announce="props.announce === false ? false : announcePosition"
    :class="cn(stepperClasses, props.class)"
  >
    <slot
      v-bind="slotProps"
      :is-next-disabled="!isOpen((slotProps.modelValue ?? 1) + 1)"
      :is-prev-disabled="!isOpen((slotProps.modelValue ?? 1) - 1)"
      :go-to-step="(step: number) => moveTo(step, () => slotProps.goToStep(step))"
      :next-step="() => moveTo((slotProps.modelValue ?? 1) + 1, slotProps.nextStep)"
      :prev-step="() => moveTo((slotProps.modelValue ?? 1) - 1, slotProps.prevStep)"
    />
  </StepperRoot>
</template>
