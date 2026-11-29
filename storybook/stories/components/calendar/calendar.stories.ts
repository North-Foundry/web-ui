/**
 * Each story shows the same Vue file that its Code panel displays.
 */
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import type { Component } from 'vue';

import AgendaViewExample from './examples/CalendarAgendaViewExample.vue';
import agendaViewSource from './examples/CalendarAgendaViewExample.vue?raw';
import EventDetailsExample from './examples/CalendarEventDetailsExample.vue';
import eventDetailsSource from './examples/CalendarEventDetailsExample.vue?raw';
import EventExample from './examples/CalendarEventExample.vue';
import eventSource from './examples/CalendarEventExample.vue?raw';
import MonthViewExample from './examples/CalendarMonthViewExample.vue';
import monthViewSource from './examples/CalendarMonthViewExample.vue?raw';
import RootExample from './examples/CalendarRootExample.vue';
import rootSource from './examples/CalendarRootExample.vue?raw';
import TimeGridExample from './examples/CalendarTimeGridExample.vue';
import timeGridSource from './examples/CalendarTimeGridExample.vue?raw';
import ToolbarExample from './examples/CalendarToolbarExample.vue';
import toolbarSource from './examples/CalendarToolbarExample.vue?raw';
import CustomEditorExample from './examples/CustomEditorExample.vue';
import customEditorSource from './examples/CustomEditorExample.vue?raw';
import CustomEventDetailsExample from './examples/CustomEventDetailsExample.vue';
import customEventDetailsSource from './examples/CustomEventDetailsExample.vue?raw';
import CustomTemplatesExample from './examples/CustomTemplatesExample.vue';
import customTemplatesSource from './examples/CustomTemplatesExample.vue?raw';
import CustomViewsExample from './examples/CustomViewsExample.vue';
import customViewsSource from './examples/CustomViewsExample.vue?raw';
import EditableCalendarExample from './examples/EditableCalendarExample.vue';
import editableCalendarSource from './examples/EditableCalendarExample.vue?raw';
import HostPanelExample from './examples/HostPanelExample.vue';
import hostPanelSource from './examples/HostPanelExample.vue?raw';

const meta = {
  title: 'Components/Calendar',
  parameters: { layout: 'fullscreen', docs: { codePanel: true } },
} satisfies Meta;

export default meta;

type Story = StoryObj<typeof meta>;

/**
 * Renders a standalone Vue example and displays its original source.
 */
function example(component: Component, code: string): Story {
  return {
    render: () => ({
      components: { Example: component },
      template: '<div class="mx-auto w-full max-w-7xl p-4 md:p-8"><Example /></div>',
    }),
    parameters: { docs: { source: { code, language: 'html', type: 'code' } } },
  };
}

export const Overview: Story = example(RootExample, rootSource);
export const Editable: Story = example(EditableCalendarExample, editableCalendarSource);
export const CustomTemplates: Story = example(CustomTemplatesExample, customTemplatesSource);
export const CustomEditor: Story = example(CustomEditorExample, customEditorSource);
export const CustomViews: Story = example(CustomViewsExample, customViewsSource);
export const HostPanel: Story = example(HostPanelExample, hostPanelSource);
export const Toolbar: Story = example(ToolbarExample, toolbarSource);
export const MonthView: Story = example(MonthViewExample, monthViewSource);
export const TimeGrid: Story = example(TimeGridExample, timeGridSource);
export const AgendaView: Story = example(AgendaViewExample, agendaViewSource);
export const Event: Story = example(EventExample, eventSource);
export const EventDetails: Story = example(EventDetailsExample, eventDetailsSource);
export const CustomEventDetails: Story = example(
  CustomEventDetailsExample,
  customEventDetailsSource,
);
