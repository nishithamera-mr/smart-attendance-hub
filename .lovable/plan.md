# Netlify deployment integration

## Goal
Add Netlify's official TanStack Start Vite integration without replacing Lovable's existing build, Nitro setup, or custom server entry.

## Steps
1. Add the official Netlify plugin as a development dependency, after verifying it supports the installed TanStack Start and Vite versions.
2. Register it through the existing Lovable Vite configuration's plugin extension, retaining all current options and automatic plugins.
3. Add Netlify build settings that publish `dist/client` without changing routes or application behavior.
4. Run the production build and report whether it succeeds and where Netlify's client output is written.

## Compatibility safeguard
If the Netlify plugin conflicts with the existing Nitro or custom server output, do not disable or replace those settings; leave the incompatible integration out and report the specific build result.
