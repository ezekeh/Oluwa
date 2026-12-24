import { createClient } from 'next-sanity'
import { projectId, dataset, apiVersion, isConfigured } from '@/sanity/env'

const token = process.env.SANITY_WRITE_TOKEN || process.env.SANITY_API_TOKEN || ''

export const sanityReadClient = isConfigured
  ? createClient({ projectId, dataset, apiVersion, useCdn: false, perspective: 'published' })
  : null

export const sanityWriteClient = isConfigured
  ? createClient({ projectId, dataset, apiVersion, useCdn: false, token })
  : null

export function requireWriteClient() {
  if (!sanityWriteClient) throw new Error('Sanity is not configured (missing project ID).')
  if (!token) throw new Error('SANITY_WRITE_TOKEN is not set — add it to save orders and enquiries.')
  return sanityWriteClient
}

export async function readOr(fallback, query, params = {}) {
  if (!sanityReadClient) return fallback
  try {
    const data = await sanityReadClient.fetch(query, params, { cache: 'no-store' })
    return data ?? fallback
  } catch {
    return fallback
  }
}
