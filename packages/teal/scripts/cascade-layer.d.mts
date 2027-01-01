import type { Plugin } from 'postcss'

export declare const LAYER: 'teal'
export declare const BASE_LAYER: 'teal-base'
export declare const cascadeLayer: Plugin
export declare function layerFile(css: string, layer: string): string
