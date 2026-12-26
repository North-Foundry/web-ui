/**
 * Types `.vue` files for plain TypeScript, which ESLint uses. `vue-tsc` reads the files themselves and never
 * needs this.
 */
declare module '*.vue' {
  import { type DefineComponent } from 'vue'

  const component: DefineComponent
  export default component
}
