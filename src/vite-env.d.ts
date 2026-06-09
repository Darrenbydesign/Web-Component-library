/// <reference types="vite/client" />

declare module '*.css?raw' {
  const cssText: string;
  export default cssText;
}
