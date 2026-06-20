export type D3Module = typeof import('d3');

let d3LoadPromise: Promise<D3Module> | null = null;

export function loadD3(): Promise<D3Module> {
  d3LoadPromise ??= import('d3');
  return d3LoadPromise;
}
