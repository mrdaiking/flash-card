/// <reference types="@raycast/api">

/* 🚧 🚧 🚧
 * This file is auto-generated from the extension's manifest.
 * Do not modify manually. Instead, update the `package.json` file.
 * 🚧 🚧 🚧 */

/* eslint-disable @typescript-eslint/ban-types */

type ExtensionPreferences = {
  /** App URL - e.g. https://cards.example.com (use the HTTPS tunnel, the PIN is sent here) */
  "appUrl": string,
  /** PIN - APP_PIN from the server .env */
  "pin": string
}

/** Preferences accessible in all the extension's commands */
declare type Preferences = ExtensionPreferences

declare namespace Preferences {
  /** Preferences accessible in the `search-cards` command */
  export type SearchCards = ExtensionPreferences & {}
  /** Preferences accessible in the `add-card` command */
  export type AddCard = ExtensionPreferences & {}
  /** Preferences accessible in the `due-count` command */
  export type DueCount = ExtensionPreferences & {}
}

declare namespace Arguments {
  /** Arguments passed to the `search-cards` command */
  export type SearchCards = {}
  /** Arguments passed to the `add-card` command */
  export type AddCard = {}
  /** Arguments passed to the `due-count` command */
  export type DueCount = {}
}

