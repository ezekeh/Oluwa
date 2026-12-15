// "Download as CSV": one button per list of form submissions. The file opens in Excel or
// Google Sheets. It's made in the browser from what the logged-in editor can already see,
// so no extra password or token is needed.
import { useEffect, useState } from 'react'
import { useClient } from 'sanity'
import { Box, Button, Card, Flex, Heading, Stack, Text } from '@sanity/ui'
import { DownloadIcon } from '@sanity/icons/Download'
import { FORMS, FORM_TYPES, waLink } from '../../lib/forms'

const when = (iso) => {
  if (!iso) return ''
  const d = new Date(iso)
  const p = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`
}

// Excel treats a cell starting with = + - or @ as a formula. Anything a visitor typed is
// made safe by starting it with an apostrophe, so it always shows as plain text.
const cell = (value) => {
  let v = value === undefined || value === null ? '' : String(value)
  if (/^[=+\-@\t\r]/.test(v)) v = "'" + v
  return `"${v.replace(/"/g, '""')}"`
}

export function toCsv(type, docs) {
  const fields = FORMS[type].fields.filter((f) => f.type !== 'consent')
  const header = ['Sent on', ...fields.map((f) => f.label), 'WhatsApp link', 'Agreed to be contacted', 'Form', 'Page']
  const rows = docs.map((d) => [
    cell(when(d.submittedAt)),
    ...fields.map((f) =>
      // Phone numbers are written as ="+234…" so Excel keeps the + and every digit.
      f.type === 'whatsapp' && d[f.name] ? `"=""${String(d[f.name]).replace(/[^\d+]/g, '')}"""` : cell(d[f.name]),
    ),
    cell(d.whatsapp ? waLink(d.whatsapp) : ''),
    cell(d.consent ? 'Yes' : 'No'),
    cell(d.formName),
    cell(d.page),
  ])
  return [header.map(cell).join(','), ...rows.map((r) => r.join(','))].join('\r\n')
}

function save(filename, text) {
  const blob = new Blob(['\uFEFF' + text], { type: 'text/csv;charset=utf-8' }) // \uFEFF at the start tells Excel the file is UTF-8
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 2000)
}

export function ExportPane() {
  const client = useClient({ apiVersion: '2025-10-01' })
  const [counts, setCounts] = useState({})
  const [busy, setBusy] = useState(null)
  const [problem, setProblem] = useState(null)

  useEffect(() => {
    const query = `{ ${FORM_TYPES.map((t) => `"${t}": count(*[_type == "${t}"])`).join(', ')} }`
    client.fetch(query).then(setCounts).catch(() => {})
  }, [client])

  const download = async (type) => {
    setBusy(type)
    setProblem(null)
    try {
      const docs = await client.fetch(`*[_type == $type && !(_id in path("drafts.**"))] | order(submittedAt desc)`, { type })
      const today = new Date().toISOString().slice(0, 10)
      const name = FORMS[type].listTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-')
      save(`${name}-${today}.csv`, toCsv(type, docs))
    } catch (err) {
      setProblem(`Couldn’t download: ${err?.message || err}`)
    } finally {
      setBusy(null)
    }
  }

  return (
    <Box padding={4}>
      <Stack gap={4}>
        <Heading size={1}>Download form submissions</Heading>
        <Text muted size={1}>
          Each file opens in Excel or Google Sheets, newest first. It includes every submission in that list.
        </Text>
        <Stack gap={2}>
          {FORM_TYPES.map((type) => (
            <Card key={type} padding={3} radius={2} border>
              <Flex align="center" gap={3}>
                <Box flex={1}>
                  <Text weight="semibold">{FORMS[type].listTitle}</Text>
                  <Box marginTop={2}>
                    <Text muted size={1}>{counts[type] ?? '…'} {counts[type] === 1 ? 'submission' : 'submissions'}</Text>
                  </Box>
                </Box>
                <Button
                  icon={DownloadIcon}
                  text="Download CSV"
                  mode="ghost"
                  loading={busy === type}
                  disabled={!counts[type]}
                  onClick={() => download(type)}
                />
              </Flex>
            </Card>
          ))}
        </Stack>
        {problem && <Card padding={3} radius={2} tone="critical"><Text size={1}>{problem}</Text></Card>}
      </Stack>
    </Box>
  )
}
