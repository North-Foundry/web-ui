import { createContext } from 'reka-ui';

/**
 * Every message of the stepper, by code, with the parameters its sentence can use. All of them are
 * for screen readers.
 */
export interface StepperMessages {
  /**
   * Names the group of steps, unless it has an `aria-label` of its own.
   */
  'stepper.label': Record<never, never>;
  /**
   * Announced when the current step changes.
   */
  'stepper.position': { step: number; total: number };
  /**
   * Read after the title of a step that is done, as its tick is only drawn.
   */
  'stepper.completed': Record<never, never>;
}

export type StepperMessageCode = keyof StepperMessages;

/**
 * What a step tells the root about itself.
 */
export interface StepperStep {
  /**
   * Its number, from 1.
   */
  step: number;
  /**
   * Whether it cannot be chosen.
   */
  disabled: boolean;
}

/**
 * What the root shares with its parts beyond reka-ui's own context.
 */
interface StepperSettings {
  /**
   * Writes the words that follow the title of a step that is done.
   */
  sayCompleted: () => string;
  /**
   * Adds a step to the ones the root knows, and returns the function that takes it away.
   */
  addStep: (read: () => StepperStep) => () => void;
}

export const [injectStepperSettings, provideStepperSettings] =
  createContext<StepperSettings>('Stepper');

/**
 * Classes of the root: the steps share its width in a row, or stand in a column.
 */
export const stepperClasses = `
  flex

  w-full

  data-[orientation=vertical]:flex-col
`;
