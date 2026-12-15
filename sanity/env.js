// Which Sanity project the website and the editor connect to.
// These come from the .env.local file (see README.md, step 2).
export const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || ''
export const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || 'production'
export const apiVersion = '2025-10-01'

// Until a project ID is set, the site runs on the starter content in seed/content.js,
// so it can be previewed before Sanity is set up.
export const isConfigured = /^[a-z0-9-]+$/.test(projectId)
