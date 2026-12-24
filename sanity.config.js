'use client'
// The editor (Sanity Studio). It opens at /studio on the website.
import { defineConfig } from 'sanity'
import { structureTool } from 'sanity/structure'
import { projectId, dataset, apiVersion } from './sanity/env'
import { schemaTypes, SINGLETONS, SUBMISSION_TYPES, LEAD_TYPES } from './sanity/schemaTypes'
import { structure } from './sanity/structure'
import { acceptApplicationAction } from './sanity/documentActions/AcceptApplication'

// Only the website's forms and checkout create these; editors can read and delete them.
const NOT_CREATABLE = [...SINGLETONS, ...SUBMISSION_TYPES, ...LEAD_TYPES]

export default defineConfig({
  name: 'default',
  title: 'Oluwatosin David-Sat website',
  basePath: '/studio',
  projectId,
  dataset,
  apiVersion,
  plugins: [structureTool({ structure })],
  schema: {
    types: schemaTypes,
    // One-of-a-kind pages can't be created again from the "+" menu...
    templates: (templates) => templates.filter(({ schemaType }) => !NOT_CREATABLE.includes(schemaType)),
  },
  document: {
    // ...and can't be deleted or duplicated by accident.
    actions: (actions, { schemaType }) => {
      if (SINGLETONS.includes(schemaType))
        return actions.filter(({ action }) => ['publish', 'discardChanges', 'restore'].includes(action))
      if ([...SUBMISSION_TYPES, ...LEAD_TYPES].includes(schemaType))
        return [acceptApplicationAction, ...actions.filter(({ action }) => action === 'delete')]
      return [acceptApplicationAction, ...actions]
    },
    newDocumentOptions: (options) => options.filter(({ templateId }) => !NOT_CREATABLE.includes(templateId)),
  },
})
